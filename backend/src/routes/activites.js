const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/activites
router.post("/", authenticate, async (req, res) => {
  const { type, contenu, prospectId } = req.body;
  if (!type || !contenu || !prospectId) return res.status(400).json({ error: "Champs manquants" });
  try {
    const activite = await prisma.activite.create({
      data: { type, contenu, prospectId: parseInt(prospectId) },
    });
    res.status(201).json(activite);
  } catch {
    res.status(500).json({ error: "Erreur création activité" });
  }
});

// DELETE /api/activites/:id
router.delete("/:id", authenticate, async (req, res) => {
  try {
    await prisma.activite.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Activité supprimée" });
  } catch {
    res.status(500).json({ error: "Erreur suppression" });
  }
});

module.exports = router;
