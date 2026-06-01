import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const NAV = [
  { to: "/", icon: "📊", label: "Dashboard" },
  { to: "/prospects", icon: "👥", label: "Prospects" },
  { to: "/kanban", icon: "📋", label: "Kanban" },
  { to: "/stats", icon: "📈", label: "Statistiques" },
  { to: "/utilisateurs", icon: "⚙️", label: "Utilisateurs", adminOnly: true },
  { to: "/integrations", icon: "INT", label: "Intégrations", adminOnly: true },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: 230, background: "#1a3a5c", display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 50,
        boxShadow: "3px 0 20px rgba(0,0,0,0.2)",
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{
            background: "#e8a020", color: "#fff", fontFamily: "'Playfair Display', serif",
            fontWeight: 900, fontSize: 22, borderRadius: 10, padding: "6px 16px",
            display: "inline-block", letterSpacing: 1, marginBottom: 8,
          }}>IGATE</div>
          <div style={{ color: "#94b3cf", fontSize: 11, marginTop: 4 }}>CRM Prospects</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {NAV.filter(n => !n.adminOnly || user?.role === "ADMIN").map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to === "/"} style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 12, padding: "11px 14px",
              borderRadius: 10, marginBottom: 4, textDecoration: "none",
              background: isActive ? "rgba(232,160,32,0.2)" : "transparent",
              color: isActive ? "#e8a020" : "#94b3cf",
              fontWeight: isActive ? 700 : 500, fontSize: 14,
              borderLeft: isActive ? "3px solid #e8a020" : "3px solid transparent",
              transition: "all 0.15s",
            })}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%", background: "#e8a020",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, color: "#fff", fontSize: 14,
            }}>{user?.nom?.charAt(0) || "?"}</div>
            <div>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{user?.nom}</div>
              <div style={{ color: "#94b3cf", fontSize: 11 }}>{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{
            width: "100%", background: "rgba(255,255,255,0.08)", color: "#94b3cf",
            border: "none", borderRadius: 8, padding: "8px 0", fontSize: 12,
            cursor: "pointer", fontWeight: 600,
          }}>🚪 Déconnexion</button>
        </div>
      </aside>

      {/* Content */}
      <main style={{ marginLeft: 230, flex: 1, minHeight: "100vh", background: "#f4f6fa" }}>
        {children}
      </main>
    </div>
  );
}
