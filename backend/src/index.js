require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const prospectsRoutes = require("./routes/prospects");
const activitesRoutes = require("./routes/activites");
const statsRoutes = require("./routes/stats");
const usersRoutes = require("./routes/users");
const integrationsRoutes = require("./routes/integrations");

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

// Health check
app.get("/health", (req, res) => res.json({ status: "ok", service: "IGATE CRM API" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/prospects", prospectsRoutes);
app.use("/api/activites", activitesRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/integrations", integrationsRoutes);

// 404
app.use((req, res) => res.status(404).json({ error: "Route non trouvée" }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Erreur serveur interne" });
});

app.listen(PORT, () => {
  console.log(`🚀 IGATE CRM API démarré sur le port ${PORT}`);
  console.log(`📊 Environnement: ${process.env.NODE_ENV || "development"}`);
});
