const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/prospects - Liste avec filtres
router.get("/", authenticate, async (req, res) => {
  const { search, statut, formation, page = 1, limit = 50 } = req.query;

  const where = {};
  if (search) {
    where.OR = [
      { nom: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { tel: { contains: search } },
    ];
  }
  if (statut && statut !== "Tous") where.statut = statut;
  if (formation && formation !== "Toutes") where.formation = formation;

  try {
    const [total, prospects] = await Promise.all([
      prisma.prospect.count({ where }),
      prisma.prospect.findMany({
        where,
        include: { conseiller: { select: { id: true, nom: true } }, activites: { orderBy: { date: "desc" }, take: 3 } },
        orderBy: { createdAt: "desc" },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
    ]);

    res.json({ data: prospects, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /api/prospects/:id
router.get("/:id", authenticate, async (req, res) => {
  try {
    const prospect = await prisma.prospect.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        conseiller: { select: { id: true, nom: true } },
        activites: { orderBy: { date: "desc" } },
      },
    });
    if (!prospect) return res.status(404).json({ error: "Prospect introuvable" });
    res.json(prospect);
  } catch {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST /api/prospects
router.post("/", authenticate, async (req, res) => {
  const { nom, email, tel, formation, statut, source, dateContact, notes } = req.body;
  if (!nom || !formation) return res.status(400).json({ error: "Nom et formation requis" });

  try {
    const prospect = await prisma.prospect.create({
      data: {
        nom, email, tel, formation,
        statut: statut || "NOUVEAU",
        source: source || "Site web",
        dateContact: dateContact ? new Date(dateContact) : new Date(),
        notes,
        userId: req.user.id,
      },
    });
    res.status(201).json(prospect);
  } catch (err) {
    res.status(500).json({ error: "Erreur création prospect" });
  }
});

// PUT /api/prospects/:id
router.put("/:id", authenticate, async (req, res) => {
  const { nom, email, tel, formation, statut, source, dateContact, notes } = req.body;
  try {
    const prospect = await prisma.prospect.update({
      where: { id: parseInt(req.params.id) },
      data: {
        nom, email, tel, formation, statut, source, notes,
        dateContact: dateContact ? new Date(dateContact) : undefined,
      },
    });
    res.json(prospect);
  } catch {
    res.status(500).json({ error: "Erreur mise à jour" });
  }
});

// PATCH /api/prospects/:id/statut
router.patch("/:id/statut", authenticate, async (req, res) => {
  const { statut } = req.body;
  try {
    const prospect = await prisma.prospect.update({
      where: { id: parseInt(req.params.id) },
      data: { statut },
    });
    // Auto-log activité
    await prisma.activite.create({
      data: {
        type: "note",
        contenu: `Statut changé vers: ${statut}`,
        prospectId: prospect.id,
      },
    });
    res.json(prospect);
  } catch {
    res.status(500).json({ error: "Erreur mise à jour statut" });
  }
});

// DELETE /api/prospects/:id
router.delete("/:id", authenticate, async (req, res) => {
  try {
    await prisma.prospect.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Prospect supprimé" });
  } catch {
    res.status(500).json({ error: "Erreur suppression" });
  }
});

module.exports = router;
