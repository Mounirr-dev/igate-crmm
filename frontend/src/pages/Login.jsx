import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Identifiants incorrects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #1a3a5c 0%, #0f2240 60%, #1a3a5c 100%)",
    }}>
      <div style={{
        background: "#fff", borderRadius: 24, padding: "44px 40px", width: "100%", maxWidth: 420,
        boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            display: "inline-block", background: "#e8a020", color: "#fff",
            fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 26,
            borderRadius: 12, padding: "8px 22px", letterSpacing: 1, marginBottom: 16,
          }}>IGATE</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a3a5c", fontSize: 24, marginBottom: 6 }}>
            CRM — Connexion
          </h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>Accès réservé à l'équipe IGATE</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@igategroup.ma" style={inputStyle} required />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>Mot de passe</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" style={inputStyle} required />
          </div>

          {error && (
            <div style={{ background: "#fee2e2", color: "#dc2626", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 18 }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "13px 0", background: "#1a3a5c", color: "#fff",
            border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1,
            transition: "background 0.2s",
          }}>
            {loading ? "Connexion..." : "🔐 Se connecter"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 24, padding: 14, background: "#f8fafc", borderRadius: 10, fontSize: 12, color: "#94a3b8" }}>
          <strong>Demo :</strong> admin@igategroup.ma / admin123
        </div>
      </div>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 };
const inputStyle = { width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0", borderRadius: 9, fontSize: 14, outline: "none", fontFamily: "inherit", background: "#f8fafc", color: "#1e293b", boxSizing: "border-box" };
