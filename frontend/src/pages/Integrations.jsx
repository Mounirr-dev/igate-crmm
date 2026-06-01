import { useEffect, useState } from "react";
import { integrationsService } from "../services/api";

const HELP = {
  meta: {
    title: "Facebook / Instagram Ads",
    text: "URL callback, verify token Meta, token webhook et access token.",
    accent: "#1877f2",
  },
  site: {
    title: "Formulaire site web",
    text: "URL et token a coller dans le formulaire existant du site.",
    accent: "#10b981",
  },
  tiktok: {
    title: "TikTok Lead Gen",
    text: "URL webhook et token a coller dans TikTok Lead Generation.",
    accent: "#111827",
  },
};

export default function Integrations() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await integrationsService.getSettings();
      setSettings(res.data);
    } catch {
      alert("Impossible de charger les integrations");
    } finally {
      setLoading(false);
    }
  };

  const updateLocal = (provider, patch) => {
    setSettings(settings.map((item) => (item.provider === provider ? { ...item, ...patch } : item)));
  };

  const save = async (item) => {
    setSaving(item.provider);
    try {
      const res = await integrationsService.updateSetting(item.provider, {
        enabled: item.enabled,
        verifyToken: item.verifyToken,
        webhookToken: item.webhookToken,
        accessToken: item.accessToken,
      });
      updateLocal(item.provider, res.data);
    } catch {
      alert("Erreur pendant la sauvegarde");
    } finally {
      setSaving("");
    }
  };

  const generateToken = async (provider) => {
    setSaving(provider);
    try {
      const res = await integrationsService.generateToken(provider);
      updateLocal(provider, res.data);
    } catch {
      alert("Erreur pendant la generation du token");
    } finally {
      setSaving("");
    }
  };

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value || "");
      setCopied(key);
      setTimeout(() => setCopied(""), 1400);
    } catch {
      alert("Copie impossible");
    }
  };

  if (loading) return <div style={page}>Chargement...</div>;

  return (
    <div style={page}>
      <div style={{ marginBottom: 26 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", margin: 0, fontSize: 34 }}>
          Intégrations
        </h1>
        <p style={{ color: "#64748b", marginTop: 8, fontSize: 14 }}>
          Connectez Meta, TikTok et le formulaire du site avec des clics, sans modifier le code.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 18 }}>
        {settings.map((item) => {
          const help = HELP[item.provider] || {};
          const busy = saving === item.provider;

          return (
            <section key={item.provider} style={{ ...card, borderTop: `4px solid ${help.accent || "#e8a020"}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 14, alignItems: "flex-start" }}>
                <div>
                  <h2 style={{ margin: 0, color: "#1a3a5c", fontSize: 20 }}>{help.title || item.label}</h2>
                  <p style={{ margin: "8px 0 0", color: "#64748b", lineHeight: 1.5, fontSize: 13 }}>{help.text}</p>
                </div>
                <button
                  onClick={() => updateLocal(item.provider, { enabled: !item.enabled })}
                  style={{
                    ...toggle,
                    background: item.enabled ? "#dcfce7" : "#e2e8f0",
                    color: item.enabled ? "#166534" : "#475569",
                  }}
                >
                  {item.enabled ? "Actif" : "Inactif"}
                </button>
              </div>

              <div style={{ marginTop: 18 }}>
                <Label>URL webhook</Label>
                <CopyRow
                  value={item.callbackUrl}
                  copied={copied === `${item.provider}-url`}
                  onCopy={() => copy(item.callbackUrl, `${item.provider}-url`)}
                />
              </div>

              <div style={{ marginTop: 14 }}>
                <Label>Token webhook</Label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={item.webhookToken || ""}
                    onChange={(e) => updateLocal(item.provider, { webhookToken: e.target.value })}
                    style={input}
                    placeholder="Token secret"
                  />
                  <button onClick={() => generateToken(item.provider)} disabled={busy} style={secondaryButton}>
                    Generer
                  </button>
                  <button
                    onClick={() => copy(item.webhookToken, `${item.provider}-token`)}
                    disabled={!item.webhookToken}
                    style={secondaryButton}
                  >
                    {copied === `${item.provider}-token` ? "Copie" : "Copier"}
                  </button>
                </div>
              </div>

              {item.provider === "meta" && (
                <>
                  <div style={{ marginTop: 14 }}>
                    <Label>Verify token Meta</Label>
                    <input
                      value={item.verifyToken || ""}
                      onChange={(e) => updateLocal(item.provider, { verifyToken: e.target.value })}
                      style={input}
                      placeholder="Token de verification Meta"
                    />
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <Label>Access token Meta</Label>
                    <input
                      value={item.accessToken || ""}
                      onChange={(e) => updateLocal(item.provider, { accessToken: e.target.value })}
                      style={input}
                      placeholder="Optionnel"
                    />
                  </div>
                </>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
                <button onClick={() => save(item)} disabled={busy} style={primaryButton}>
                  {busy ? "Sauvegarde..." : "Sauvegarder"}
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Label({ children }) {
  return <label style={label}>{children}</label>;
}

function CopyRow({ value, copied, onCopy }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input value={value || ""} readOnly style={{ ...input, background: "#f8fafc" }} />
      <button onClick={onCopy} style={secondaryButton}>{copied ? "Copie" : "Copier"}</button>
    </div>
  );
}

const page = { padding: 28, minHeight: "100vh", background: "#f4f6fa" };
const card = { background: "#fff", borderRadius: 8, padding: 22, boxShadow: "0 8px 26px rgba(15,23,42,0.08)" };
const label = { display: "block", color: "#64748b", fontSize: 11, fontWeight: 800, marginBottom: 6, textTransform: "uppercase" };
const input = { width: "100%", border: "1px solid #dbe3ef", borderRadius: 8, padding: "11px 12px", fontSize: 13, color: "#1e293b", boxSizing: "border-box" };
const primaryButton = { border: "none", borderRadius: 8, background: "#1a3a5c", color: "#fff", padding: "11px 16px", fontWeight: 800, cursor: "pointer" };
const secondaryButton = { border: "1px solid #dbe3ef", borderRadius: 8, background: "#fff", color: "#1a3a5c", padding: "10px 12px", fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap" };
const toggle = { border: "none", borderRadius: 999, padding: "7px 12px", fontSize: 12, fontWeight: 800, cursor: "pointer" };
