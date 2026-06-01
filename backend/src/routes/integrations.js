const express = require("express");
const crypto = require("crypto");
const { PrismaClient } = require("@prisma/client");
const { authenticate, requireAdmin } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

const DEFAULT_FORMATION = "A definir";
const PROVIDERS = {
  meta: {
    label: "Meta Lead Ads",
    source: "Meta Lead Ads",
    endpoint: "/api/integrations/meta",
    tokenEnv: "META_WEBHOOK_TOKEN",
    verifyEnv: "META_VERIFY_TOKEN",
    accessEnv: "META_ACCESS_TOKEN",
  },
  site: {
    label: "Site web",
    source: "Site web",
    endpoint: "/api/integrations/site",
    tokenEnv: "SITE_FORM_TOKEN",
  },
  tiktok: {
    label: "TikTok Lead Gen",
    source: "TikTok Lead Gen",
    endpoint: "/api/integrations/tiktok",
    tokenEnv: "TIKTOK_WEBHOOK_TOKEN",
  },
};

function publicBaseUrl(req) {
  return process.env.PUBLIC_API_URL || `${req.protocol}://${req.get("host")}`;
}

function randomToken() {
  return crypto.randomBytes(24).toString("hex");
}

async function getSetting(providerKey) {
  const provider = PROVIDERS[providerKey];
  if (!provider) return null;

  const setting = await prisma.integrationSetting.findUnique({ where: { provider: providerKey } });
  return {
    provider: providerKey,
    enabled: setting?.enabled || false,
    verifyToken: setting?.verifyToken || process.env[provider.verifyEnv] || "",
    webhookToken: setting?.webhookToken || process.env[provider.tokenEnv] || "",
    accessToken: setting?.accessToken || process.env[provider.accessEnv] || "",
    updatedAt: setting?.updatedAt || null,
  };
}

async function readToken(req, providerKey) {
  const setting = await getSetting(providerKey);
  if (!setting?.enabled || !setting.webhookToken) return false;

  const provided =
    req.get("x-crm-webhook-token") ||
    req.get("x-webhook-token") ||
    req.query.token;

  return provided === setting.webhookToken;
}

function serializeSetting(req, setting) {
  const provider = PROVIDERS[setting.provider];
  return {
    provider: setting.provider,
    label: provider.label,
    enabled: setting.enabled,
    endpoint: provider.endpoint,
    callbackUrl: `${publicBaseUrl(req)}${provider.endpoint}`,
    verifyToken: setting.verifyToken,
    webhookToken: setting.webhookToken,
    accessToken: setting.accessToken,
    updatedAt: setting.updatedAt,
  };
}

function metaChangeValues(payload) {
  const values = [];

  for (const entry of payload?.entry || []) {
    for (const change of entry.changes || []) {
      if (change.value) values.push(change.value);
    }
  }

  return values;
}

function incomingPayloads(payload, source) {
  if (source === "Meta Lead Ads") {
    const values = metaChangeValues(payload);
    if (values.length) return values;
  }

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.leads)) return payload.leads;
  if (Array.isArray(payload?.data?.leads)) return payload.data.leads;
  if (Array.isArray(payload?.data)) return payload.data;

  return [payload];
}

async function enrichMetaLead(payload) {
  const leadId = payload.leadgen_id || payload.lead_id || payload.id;
  const setting = await getSetting("meta");
  const accessToken = setting?.accessToken;

  if (!leadId || !accessToken || typeof fetch !== "function") return payload;

  try {
    const params = new URLSearchParams({
      fields: "field_data,created_time,ad_id,form_id,campaign_id",
      access_token: accessToken,
    });
    const response = await fetch(`https://graph.facebook.com/${leadId}?${params.toString()}`);
    if (!response.ok) return payload;

    const details = await response.json();
    return { ...payload, ...details, leadgen_id: leadId };
  } catch (err) {
    console.error("Erreur lecture lead Meta:", err);
    return payload;
  }
}

function fieldValue(fields, names) {
  for (const name of names) {
    const found = fields.find((field) => String(field.name || field.key || "").toLowerCase() === name);
    if (!found) continue;

    if (Array.isArray(found.values)) return found.values[0];
    if (Array.isArray(found.value)) return found.value[0];
    return found.value;
  }

  return undefined;
}

function toFieldArray(payload) {
  if (Array.isArray(payload?.field_data)) return payload.field_data;
  if (Array.isArray(payload?.fields)) return payload.fields;
  if (Array.isArray(payload?.data?.field_data)) return payload.data.field_data;
  return [];
}

function normalizeLead(payload, source) {
  const fields = toFieldArray(payload);

  const firstName = payload.first_name || payload.prenom || fieldValue(fields, ["first_name", "prenom"]);
  const lastName = payload.last_name || payload.nom_famille || fieldValue(fields, ["last_name", "nom", "nom_famille"]);
  const fullName =
    payload.nom ||
    payload.name ||
    payload.full_name ||
    fieldValue(fields, ["full_name", "name", "nom_complet", "nom complet"]) ||
    [firstName, lastName].filter(Boolean).join(" ");

  const metadata = {
    campaign: payload.campaign_name || payload.campaign || payload.campaign_id,
    adset: payload.adset_name || payload.adset_id,
    ad: payload.ad_name || payload.ad_id,
    form: payload.form_name || payload.form_id,
    leadId: payload.leadgen_id || payload.lead_id || payload.id,
  };

  return {
    nom: fullName || "Prospect sans nom",
    email: payload.email || fieldValue(fields, ["email", "e-mail", "mail"]),
    tel:
      payload.tel ||
      payload.phone ||
      payload.phone_number ||
      payload.telephone ||
      fieldValue(fields, ["phone_number", "phone", "tel", "telephone"]),
    formation:
      payload.formation ||
      payload.programme ||
      payload.program ||
      payload.course ||
      fieldValue(fields, ["formation", "programme", "program", "course"]) ||
      DEFAULT_FORMATION,
    source,
    notes: buildNotes(payload, source, metadata),
  };
}

function buildNotes(payload, source, metadata) {
  const lines = [`Lead recu depuis ${source}.`];

  for (const [label, value] of Object.entries(metadata)) {
    if (value) lines.push(`${label}: ${value}`);
  }

  const message = payload.message || payload.notes || payload.commentaire;
  if (message) lines.push(`message: ${message}`);

  return lines.join("\n");
}

function duplicateWhere(lead) {
  const OR = [];
  if (lead.email) OR.push({ email: lead.email });
  if (lead.tel) OR.push({ tel: lead.tel });
  return OR.length ? { OR } : null;
}

async function saveLead(payload, source) {
  const lead = normalizeLead(payload, source);
  const where = duplicateWhere(lead);
  const existing = where
    ? await prisma.prospect.findFirst({
        where,
        orderBy: { createdAt: "desc" },
      })
    : null;

  if (existing) {
    await prisma.activite.create({
      data: {
        type: "note",
        contenu: `Nouveau lead ${source} recu pour ce prospect.\n${lead.notes}`,
        prospectId: existing.id,
      },
    });

    return {
      prospect: await prisma.prospect.update({
        where: { id: existing.id },
        data: {
          nom: lead.nom || existing.nom,
          email: lead.email || existing.email,
          tel: lead.tel || existing.tel,
          formation: lead.formation || existing.formation,
          source: lead.source,
          notes: [existing.notes, lead.notes].filter(Boolean).join("\n\n"),
          dateContact: new Date(),
        },
      }),
      created: false,
    };
  }

  return {
    prospect: await prisma.prospect.create({
      data: {
        nom: lead.nom,
        email: lead.email,
        tel: lead.tel,
        formation: lead.formation,
        source: lead.source,
        notes: lead.notes,
        statut: "NOUVEAU",
        dateContact: new Date(),
      },
    }),
    created: true,
  };
}

async function handleIncomingLead(req, res, providerKey) {
  const provider = PROVIDERS[providerKey];
  if (!provider) return res.status(404).json({ error: "Integration introuvable" });

  if (!(await readToken(req, providerKey))) {
    return res.status(401).json({ error: "Token webhook invalide" });
  }

  try {
    const payloads = incomingPayloads(req.body || {}, provider.source);
    const saved = [];

    for (const payload of payloads) {
      const leadPayload = providerKey === "meta" ? await enrichMetaLead(payload) : payload;
      saved.push(await saveLead(leadPayload, provider.source));
    }

    const created = saved.filter((item) => item.created).length;

    return res.status(created ? 201 : 200).json({
      ok: true,
      received: saved.length,
      created,
      updated: saved.length - created,
      prospectIds: saved.map((item) => item.prospect.id),
    });
  } catch (err) {
    console.error(`Erreur integration ${provider.source}:`, err);
    return res.status(500).json({ error: "Erreur reception lead" });
  }
}

router.get("/admin/settings", authenticate, requireAdmin, async (req, res) => {
  try {
    const settings = await Promise.all(Object.keys(PROVIDERS).map(getSetting));
    res.json(settings.map((setting) => serializeSetting(req, setting)));
  } catch (err) {
    console.error("Erreur lecture integrations:", err);
    res.status(500).json({ error: "Erreur lecture integrations" });
  }
});

router.put("/admin/settings/:provider", authenticate, requireAdmin, async (req, res) => {
  const providerKey = req.params.provider;
  if (!PROVIDERS[providerKey]) return res.status(404).json({ error: "Integration introuvable" });

  const { enabled, verifyToken, webhookToken, accessToken } = req.body;

  try {
    const current = await getSetting(providerKey);
    const setting = await prisma.integrationSetting.upsert({
      where: { provider: providerKey },
      create: {
        provider: providerKey,
        enabled: Boolean(enabled),
        verifyToken: verifyToken ?? current.verifyToken,
        webhookToken: webhookToken ?? current.webhookToken,
        accessToken: accessToken ?? current.accessToken,
      },
      update: {
        enabled: Boolean(enabled),
        verifyToken: verifyToken ?? current.verifyToken,
        webhookToken: webhookToken ?? current.webhookToken,
        accessToken: accessToken ?? current.accessToken,
      },
    });

    res.json(serializeSetting(req, setting));
  } catch (err) {
    console.error("Erreur sauvegarde integration:", err);
    res.status(500).json({ error: "Erreur sauvegarde integration" });
  }
});

router.post("/admin/settings/:provider/generate-token", authenticate, requireAdmin, async (req, res) => {
  const providerKey = req.params.provider;
  if (!PROVIDERS[providerKey]) return res.status(404).json({ error: "Integration introuvable" });

  try {
    const current = await getSetting(providerKey);
    const setting = await prisma.integrationSetting.upsert({
      where: { provider: providerKey },
      create: {
        provider: providerKey,
        enabled: current.enabled,
        verifyToken: current.verifyToken,
        webhookToken: randomToken(),
        accessToken: current.accessToken,
      },
      update: { webhookToken: randomToken() },
    });

    res.json(serializeSetting(req, setting));
  } catch (err) {
    console.error("Erreur generation token integration:", err);
    res.status(500).json({ error: "Erreur generation token integration" });
  }
});

// Verification webhook Meta Lead Ads.
router.get("/meta", async (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  const setting = await getSetting("meta");

  if (setting?.enabled && mode === "subscribe" && token === setting.verifyToken) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

router.post("/meta", (req, res) => handleIncomingLead(req, res, "meta"));
router.post("/site", (req, res) => handleIncomingLead(req, res, "site"));
router.post("/tiktok", (req, res) => handleIncomingLead(req, res, "tiktok"));

module.exports = router;
