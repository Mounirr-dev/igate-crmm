import { useState, useEffect } from "react";
import { statsService } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";

const STATUT_COLORS = {
  NOUVEAU: "#6366f1", CONTACTE: "#e8a020", INSCRIT: "#2ecc8a",
  EN_COURS: "#1a3a5c", DIPLOME: "#10b981", ABANDONNE: "#e05c5c",
};
const STATUT_LABELS = {
  NOUVEAU: "Nouveau", CONTACTE: "Contacté", INSCRIT: "Inscrit",
  EN_COURS: "En cours", DIPLOME: "Diplômé", ABANDONNE: "Abandonné",
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsService.dashboard()
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
      Chargement du dashboard...
    </div>
  );

  if (!stats) return <div style={{ padding: 40, color: "#e05c5c" }}>Erreur de chargement</div>;

  const kpis = [
    { label: "Total prospects", value: stats.total, icon: "👥", color: "#1a3a5c" },
    { label: "Inscrits", value: stats.parStatut.find(s => s.statut === "INSCRIT")?.count || 0, icon: "✅", color: "#2ecc8a" },
    { label: "En cours", value: stats.parStatut.find(s => s.statut === "EN_COURS")?.count || 0, icon: "📚", color: "#6366f1" },
    { label: "Diplômés", value: stats.parStatut.find(s => s.statut === "DIPLOME")?.count || 0, icon: "🎓", color: "#e8a020" },
    { label: "Abandons", value: stats.parStatut.find(s => s.statut === "ABANDONNE")?.count || 0, icon: "⚠️", color: "#e05c5c" },
  ];

  return (
    <div style={{ padding: 32 }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", fontSize: 28, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: "#64748b", marginBottom: 28, fontSize: 14 }}>Vue d'ensemble des prospects IGATE</p>

      {/* KPIs */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 32 }}>
        {kpis.map(k => (
          <div key={k.label} style={{
            background: "#fff", borderRadius: 16, padding: "20px 24px",
            borderLeft: `5px solid ${k.color}`, boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            flex: "1 1 160px",
          }}>
            <div style={{ fontSize: 26 }}>{k.icon}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: k.color, fontFamily: "'Playfair Display', serif" }}>{k.value}</div>
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Répartition par statut */}
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", marginBottom: 20 }}>Répartition par statut</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.parStatut.map(s => ({ name: STATUT_LABELS[s.statut] || s.statut, value: s.count }))}
                cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {stats.parStatut.map(s => (
                  <Cell key={s.statut} fill={STATUT_COLORS[s.statut] || "#94a3b8"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top formations */}
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", marginBottom: 20 }}>Top Formations</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.parFormation.map(f => ({ name: f.formation.replace("TS ", "").replace("Technicien ", "").slice(0, 20), value: f.count }))} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
              <Tooltip />
              <Bar dataKey="value" fill="#1a3a5c" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tendance + Récents */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", marginBottom: 20 }}>Tendance (6 mois)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={stats.tendanceMensuelle}>
              <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#e8a020" strokeWidth={3} dot={{ fill: "#e8a020", r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", marginBottom: 16 }}>Derniers prospects</h3>
          {stats.recent.map(p => (
            <div key={p.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 0", borderBottom: "1px solid #f1f5f9",
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13, color: "#1e293b" }}>{p.nom}</div>
                <div style={{ fontSize: 11, color: "#64748b" }}>{p.formation?.slice(0, 30)}</div>
              </div>
              <span style={{
                background: (STATUT_COLORS[p.statut] || "#94a3b8") + "22",
                color: STATUT_COLORS[p.statut] || "#94a3b8",
                border: `1.5px solid ${(STATUT_COLORS[p.statut] || "#94a3b8")}55`,
                borderRadius: 16, padding: "3px 10px", fontSize: 11, fontWeight: 700,
              }}>{STATUT_LABELS[p.statut] || p.statut}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
