import { useState, useEffect } from "react";
import { usersService } from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function Utilisateurs() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ email:"",password:"",nom:"",role:"CONSEILLER" });
  const [saving, setSaving] = useState(false);
  const { user: me } = useAuth();

  useEffect(() => {
    usersService.getAll().then(res => setUsers(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!form.email || !form.password || !form.nom) return alert("Tous les champs sont requis");
    setSaving(true);
    try {
      const res = await usersService.create(form);
      setUsers([...users, { ...res.data, _count: { prospects: 0 } }]);
      setShowForm(false);
      setForm({ email:"",password:"",nom:"",role:"CONSEILLER" });
    } catch(e) { alert(e.response?.data?.error || "Erreur"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (id === me?.id) return alert("Impossible de supprimer votre propre compte");
    if (!confirm("Supprimer cet utilisateur ?")) return;
    await usersService.delete(id);
    setUsers(users.filter(u => u.id !== id));
  };

  const inp = { width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:14,outline:"none",fontFamily:"inherit",background:"#f8fafc",color:"#1e293b",boxSizing:"border-box" };
  const lbl = { display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:0.5 };

  return (
    <div style={{ padding:32 }}>
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:28 }}>
        <div>
          <h1 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:28,marginBottom:4 }}>Utilisateurs</h1>
          <p style={{ color:"#64748b",fontSize:14 }}>Gestion de l'équipe CRM (Admin uniquement)</p>
        </div>
        <button onClick={()=>setShowForm(true)} style={{ background:"#1a3a5c",color:"#fff",border:"none",borderRadius:10,padding:"10px 22px",fontWeight:700,fontSize:14,cursor:"pointer" }}>
          ＋ Nouvel utilisateur
        </button>
      </div>

      {loading ? <div style={{ textAlign:"center",padding:40,color:"#64748b" }}>⏳ Chargement...</div> : (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16 }}>
          {users.map(u => (
            <div key={u.id} style={{ background:"#fff",borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",position:"relative" }}>
              <div style={{ display:"flex",alignItems:"center",gap:14,marginBottom:16 }}>
                <div style={{ width:48,height:48,borderRadius:"50%",background:u.role==="ADMIN"?"#e8a020":"#1a3a5c",color:"#fff",fontSize:18,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center" }}>
                  {u.nom?.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight:700,fontSize:15,color:"#1a3a5c" }}>{u.nom}</div>
                  <span style={{ background:u.role==="ADMIN"?"#e8a02022":"#1a3a5c18",color:u.role==="ADMIN"?"#e8a020":"#1a3a5c",border:`1.5px solid ${u.role==="ADMIN"?"#e8a02055":"#1a3a5c33"}`,borderRadius:16,padding:"2px 10px",fontSize:11,fontWeight:700 }}>
                    {u.role}
                  </span>
                </div>
              </div>
              <div style={{ fontSize:13,color:"#64748b",marginBottom:8 }}>📧 {u.email}</div>
              <div style={{ fontSize:13,color:"#64748b",marginBottom:16 }}>👥 {u._count?.prospects || 0} prospect(s) assigné(s)</div>
              {u.id !== me?.id && (
                <button onClick={()=>handleDelete(u.id)} style={{ background:"#e05c5c18",color:"#e05c5c",border:"none",borderRadius:8,padding:"7px 14px",cursor:"pointer",fontWeight:600,fontSize:12 }}>
                  🗑 Supprimer
                </button>
              )}
              {u.id === me?.id && <span style={{ fontSize:11,color:"#94a3b8" }}>👤 Votre compte</span>}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={{ position:"fixed",inset:0,background:"rgba(10,20,40,0.55)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center" }}
          onClick={e=>{ if(e.target===e.currentTarget) setShowForm(false); }}>
          <div style={{ background:"#fff",borderRadius:20,padding:36,width:"100%",maxWidth:440,boxShadow:"0 20px 60px rgba(0,0,0,0.22)" }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:22 }}>➕ Nouvel utilisateur</h2>
              <button onClick={()=>setShowForm(false)} style={{ background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#94a3b8" }}>✕</button>
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              {[{label:"Nom complet",key:"nom",type:"text"},{label:"Email",key:"email",type:"email"},{label:"Mot de passe",key:"password",type:"password"}].map(({label,key,type})=>(
                <div key={key}>
                  <label style={lbl}>{label}</label>
                  <input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} style={inp} />
                </div>
              ))}
              <div>
                <label style={lbl}>Rôle</label>
                <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} style={inp}>
                  <option value="CONSEILLER">Conseiller</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div style={{ display:"flex",gap:10,marginTop:8 }}>
                <button onClick={handleCreate} disabled={saving} style={{ flex:1,background:"#1a3a5c",color:"#fff",border:"none",borderRadius:10,padding:"12px 0",fontWeight:700,fontSize:14,cursor:"pointer",opacity:saving?0.7:1 }}>
                  {saving?"Création...":"✅ Créer"}
                </button>
                <button onClick={()=>setShowForm(false)} style={{ background:"#f1f5f9",color:"#64748b",border:"none",borderRadius:10,padding:"12px 20px",fontWeight:700,cursor:"pointer" }}>Annuler</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
