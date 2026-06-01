const express = require("express");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const { authenticate, requireAdmin } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/users - Admin only
router.get("/", authenticate, requireAdmin, async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, nom: true, role: true, createdAt: true, _count: { select: { prospects: true } } },
  });
  res.json(users);
});

// POST /api/users - Create user (admin only)
router.post("/", authenticate, requireAdmin, async (req, res) => {
  const { email, password, nom, role } = req.body;
  if (!email || !password || !nom) return res.status(400).json({ error: "Champs manquants" });
  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, nom, role: role || "CONSEILLER" },
      select: { id: true, email: true, nom: true, role: true, createdAt: true },
    });
    res.status(201).json(user);
  } catch {
    res.status(400).json({ error: "Email déjà utilisé" });
  }
});

// DELETE /api/users/:id
router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Utilisateur supprimé" });
  } catch {
    res.status(500).json({ error: "Erreur suppression" });
  }
});

module.exports = router;
