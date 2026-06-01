const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/stats/dashboard
router.get("/dashboard", authenticate, async (req, res) => {
  try {
    const [total, parStatut, parFormation, parSource, recent] = await Promise.all([
      prisma.prospect.count(),
      prisma.prospect.groupBy({ by: ["statut"], _count: { statut: true } }),
      prisma.prospect.groupBy({ by: ["formation"], _count: { formation: true }, orderBy: { _count: { formation: "desc" } }, take: 8 }),
      prisma.prospect.groupBy({ by: ["source"], _count: { source: true } }),
      prisma.prospect.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, nom: true, formation: true, statut: true, createdAt: true } }),
    ]);

    // Tendance mensuelle (6 derniers mois)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const tendance = await prisma.prospect.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true, statut: true },
    });

    const moisMap = {};
    tendance.forEach(p => {
      const mois = p.createdAt.toISOString().slice(0, 7);
      moisMap[mois] = (moisMap[mois] || 0) + 1;
    });

    res.json({
      total,
      parStatut: parStatut.map(s => ({ statut: s.statut, count: s._count.statut })),
      parFormation: parFormation.map(f => ({ formation: f.formation, count: f._count.formation })),
      parSource: parSource.map(s => ({ source: s.source, count: s._count.source })),
      tendanceMensuelle: Object.entries(moisMap).sort().map(([mois, count]) => ({ mois, count })),
      recent,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur stats" });
  }
});

module.exports = router;
