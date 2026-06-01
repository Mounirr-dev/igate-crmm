const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@igategroup.ma" },
    update: {
      password: hashedPassword,
      nom: "Admin IGATE",
      role: "ADMIN",
    },
    create: {
      email: "admin@igategroup.ma",
      password: hashedPassword,
      nom: "Admin IGATE",
      role: "ADMIN",
    },
  });

  const conseillerPassword = await bcrypt.hash("conseiller123", 10);
  const conseiller = await prisma.user.upsert({
    where: { email: "conseiller@igategroup.ma" },
    update: {
      password: conseillerPassword,
      nom: "Conseiller IGATE",
      role: "CONSEILLER",
    },
    create: {
      email: "conseiller@igategroup.ma",
      password: conseillerPassword,
      nom: "Conseiller IGATE",
      role: "CONSEILLER",
    },
  });

  // Sample prospects
  const prospects = [
    { nom: "Karim Benali", email: "k.benali@gmail.com", tel: "0612345678", formation: "TS Développement Informatique", statut: "INSCRIT", source: "Site web", notes: "Très motivé, bac+mention" },
    { nom: "Fatima Zahra Amrani", email: "fz.amrani@gmail.com", tel: "0698765432", formation: "TS Gestion des Entreprises", statut: "CONTACTE", source: "Facebook", notes: "Rappeler le lundi" },
    { nom: "Youssef El Idrissi", email: "y.idrissi@yahoo.fr", tel: "0654321987", formation: "Qualification Aide Comptable", statut: "NOUVEAU", source: "Instagram", notes: "" },
    { nom: "Nadia Moussaoui", email: "n.moussaoui@gmail.com", tel: "0677889900", formation: "Technicien Gestion Informatisée", statut: "EN_COURS", source: "Bouche à oreille", notes: "Promo 2025/2026" },
    { nom: "Omar Tahiri", email: "o.tahiri@hotmail.com", tel: "0611223344", formation: "TS Infirmier Polyvalent", statut: "DIPLOME", source: "Site web", notes: "Mention bien" },
    { nom: "Sanae Bouchikhi", email: "s.bouchikhi@gmail.com", tel: "0699001122", formation: "Formation Sage", statut: "ABANDONNE", source: "Radio Plus", notes: "Problème financier" },
    { nom: "Hamza El Fassi", email: "h.elfassi@gmail.com", tel: "0666123456", formation: "TS Développement Informatique", statut: "NOUVEAU", source: "Facebook", notes: "" },
    { nom: "Loubna Chraibi", email: "l.chraibi@gmail.com", tel: "0655987654", formation: "TS Gestion des Entreprises", statut: "CONTACTE", source: "Instagram", notes: "Intéressée par le financement" },
  ];

  for (const p of prospects) {
    await prisma.prospect.upsert({
      where: { id: prospects.indexOf(p) + 1 },
      update: {},
      create: { ...p, userId: admin.id },
    });
  }

  console.log("✅ Seed terminé !");
  console.log("📧 Admin: admin@igategroup.ma / admin123");
  console.log("📧 Conseiller: conseiller@igategroup.ma / conseiller123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
