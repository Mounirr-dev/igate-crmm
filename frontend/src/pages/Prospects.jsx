import { useState, useEffect, useCallback } from "react";
import { prospectsService } from "../services/api";

const FORMATIONS = [
  "TS Gestion des Entreprises","TS Développement Informatique","TS Infirmier Polyvalent",
  "Technicien Gestion Informatisée","Technicien Infirmier Auxiliaire","Qualification Aide Comptable",
  "Qualification Aide Soignant","Formation Entreprises","Formation Sage",
];
const STATUTS = ["NOUVEAU","CONTACTE","INSCRIT","EN_COURS","DIPLOME","ABANDONNE"];
const STATUT_LABELS = { NOUVEAU:"Nouveau",CONTACTE:"Contacté",INSCRIT:"Inscrit",EN_COURS:"En cours",DIPLOME:"Diplômé",ABANDONNE:"Abandonné" };
const STATUT_COLORS = { NOUVEAU:"#6366f1",CONTACTE:"#e8a020",INSCRIT:"#2ecc8a",EN_COURS:"#1a3a5c",DIPLOME:"#10b981",ABANDONNE:"#e05c5c" };

const EMPTY_FORM = { nom:"",email:"",tel:"",formation:FORMATIONS[0],statut:"NOUVEAU",source:"Site web",dateContact:new Date().toISOString().split("T")[0],notes:"" };

const Badge = ({ statut }) => (
  <span style={{ background:(STATUT_COLORS[statut]||"#94a3b8")+"22",color:STATUT_COLORS[statut]||"#94a3b8",border:`1.5px solid ${(STATUT_COLORS[statut]||"#94a3b8")}55`,borderRadius:20,padding:"3px 12px",fontSize:12,fontWeight:700 }}>
    {STATUT_LABELS[statut]||statut}
  </span>
);

export default function Prospects() {
  const [prospects, setProspects] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [filtreFormation, setFiltreFormation] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [selectedProspect, setSelectedProspect] = useState(null);

  const fetchProspects = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filtreStatut) params.statut = filtreStatut;
      if (filtreFormation) params.formation = filtreFormation;
      const res = await prospectsService.getAll(params);
      setProspects(res.data.data);
      setTotal(res.data.total);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [search, filtreStatut, filtreFormation]);

  useEffect(() => { fetchProspects(); }, [fetchProspects]);

  const openCreate = () => { setEditId(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (p) => { setEditId(p.id); setForm({ nom:p.nom,email:p.email||"",tel:p.tel||"",formation:p.formation,statut:p.statut,source:p.source,dateContact:p.dateContact?.split("T")[0]||"",notes:p.notes||"" }); setShowForm(true); };

  const handleSave = async () => {
    if (!form.nom || !form.formation) return alert("Nom et formation requis");
    setSaving(true);
    try {
      if (editId) await prospectsService.update(editId, form);
      else await prospectsService.create(form);
      setShowForm(false);
      fetchProspects();
    } catch(e) { alert(e.response?.data?.error || "Erreur"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Supprimer ce prospect ?")) return;
    await prospectsService.delete(id);
    fetchProspects();
    if (selectedProspect?.id === id) setSelectedProspect(null);
  };

  const inp = { width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:14,outline:"none",fontFamily:"inherit",background:"#f8fafc",color:"#1e293b",boxSizing:"border-box" };
  const lbl = { display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:0.5 };

  return (
    <div style={{ padding:32, display:"flex", gap:24 }}>
      {/* Main list */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24 }}>
          <div>
            <h1 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:28,marginBottom:4 }}>Prospects</h1>
            <p style={{ color:"#64748b",fontSize:14 }}>{total} prospect(s) au total</p>
          </div>
          <button onClick={openCreate} style={{ background:"#1a3a5c",color:"#fff",border:"none",borderRadius:10,padding:"10px 22px",fontWeight:700,fontSize:14,cursor:"pointer" }}>
            ＋ Nouveau
          </button>
        </div>

        {/* Filtres */}
        <div style={{ display:"flex",gap:12,marginBottom:20,flexWrap:"wrap" }}>
          <input placeholder="🔍 Rechercher..." value={search} onChange={e=>setSearch(e.target.value)} style={{ ...inp,maxWidth:240,background:"#fff" }} />
          <select value={filtreStatut} onChange={e=>setFiltreStatut(e.target.value)} style={{ ...inp,maxWidth:170,background:"#fff" }}>
            <option value="">Tous les statuts</option>
            {STATUTS.map(s=><option key={s} value={s}>{STATUT_LABELS[s]}</option>)}
          </select>
          <select value={filtreFormation} onChange={e=>setFiltreFormation(e.target.value)} style={{ ...inp,maxWidth:260,background:"#fff" }}>
            <option value="">Toutes formations</option>
            {FORMATIONS.map(f=><option key={f}>{f}</option>)}
          </select>
        </div>

        {/* Table */}
        <div style={{ background:"#fff",borderRadius:16,boxShadow:"0 2px 16px rgba(0,0,0,0.07)",overflow:"hidden" }}>
          {loading ? (
            <div style={{ padding:60,textAlign:"center",color:"#64748b" }}>⏳ Chargement...</div>
          ) : (
            <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
              <thead>
                <tr style={{ background:"#1a3a5c",color:"#fff" }}>
                  {["Nom","Formation","Statut","Source","Date","Actions"].map(h=>(
                    <th key={h} style={{ padding:"13px 16px",textAlign:"left",fontSize:12,fontWeight:700,letterSpacing:0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {prospects.map((p,i)=>(
                  <tr key={p.id} onClick={()=>setSelectedProspect(p)}
                    style={{ background:selectedProspect?.id===p.id?"#f0f7ff":i%2===0?"#fff":"#f8fafc",borderBottom:"1px solid #e2e8f0",cursor:"pointer",transition:"background 0.1s" }}>
                    <td style={{ padding:"12px 16px" }}>
                      <div style={{ fontWeight:600,color:"#1a3a5c" }}>{p.nom}</div>
                      <div style={{ fontSize:11,color:"#94a3b8" }}>{p.email}</div>
                    </td>
                    <td style={{ padding:"12px 16px" }}>
                      <span style={{ fontSize:11,background:"#1a3a5c11",color:"#1a3a5c",borderRadius:6,padding:"3px 8px",fontWeight:600 }}>{p.formation?.replace("TS ","").replace("Technicien ","").slice(0,25)}</span>
                    </td>
                    <td style={{ padding:"12px 16px" }}><Badge statut={p.statut} /></td>
                    <td style={{ padding:"12px 16px",color:"#64748b" }}>{p.source}</td>
                    <td style={{ padding:"12px 16px",color:"#64748b" }}>{p.dateContact?.split("T")[0]}</td>
                    <td style={{ padding:"12px 16px" }} onClick={e=>e.stopPropagation()}>
                      <div style={{ display:"flex",gap:6 }}>
                        <button onClick={()=>openEdit(p)} style={{ background:"#1a3a5c18",color:"#1a3a5c",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:12,fontWeight:600 }}>✏️</button>
                        <button onClick={()=>handleDelete(p.id)} style={{ background:"#e05c5c18",color:"#e05c5c",border:"none",borderRadius:6,padding:"5px 10px",cursor:"pointer",fontSize:12,fontWeight:600 }}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {prospects.length===0&&<tr><td colSpan={6} style={{ textAlign:"center",padding:40,color:"#94a3b8" }}>Aucun prospect trouvé</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Detail panel */}
      {selectedProspect && (
        <div style={{ width:320,background:"#fff",borderRadius:16,padding:24,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",height:"fit-content",position:"sticky",top:32 }}>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:20 }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:18 }}>Détails</h3>
            <button onClick={()=>setSelectedProspect(null)} style={{ background:"none",border:"none",fontSize:18,cursor:"pointer",color:"#94a3b8" }}>✕</button>
          </div>
          <div style={{ width:56,height:56,borderRadius:"50%",background:"#1a3a5c",color:"#fff",fontSize:22,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16 }}>
            {selectedProspect.nom?.charAt(0)}
          </div>
          <div style={{ fontWeight:700,fontSize:16,color:"#1a3a5c",marginBottom:4 }}>{selectedProspect.nom}</div>
          <Badge statut={selectedProspect.statut} />
          <div style={{ marginTop:18,display:"flex",flexDirection:"column",gap:10 }}>
            {[
              { icon:"📧",label:"Email",val:selectedProspect.email||"—" },
              { icon:"📞",label:"Tél",val:selectedProspect.tel||"—" },
              { icon:"📚",label:"Formation",val:selectedProspect.formation },
              { icon:"📡",label:"Source",val:selectedProspect.source },
              { icon:"📅",label:"Date",val:selectedProspect.dateContact?.split("T")[0]||"—" },
            ].map(({icon,label,val})=>(
              <div key={label} style={{ fontSize:13 }}>
                <span style={{ color:"#94a3b8",marginRight:6 }}>{icon}</span>
                <strong style={{ color:"#64748b" }}>{label} : </strong>
                <span style={{ color:"#1e293b" }}>{val}</span>
              </div>
            ))}
          </div>
          {selectedProspect.notes && (
            <div style={{ marginTop:16,background:"#f8fafc",borderRadius:10,padding:12,fontSize:13,color:"#475569",borderLeft:"3px solid #e8a020" }}>
              💬 {selectedProspect.notes}
            </div>
          )}
          {selectedProspect.activites?.length > 0 && (
            <div style={{ marginTop:16 }}>
              <div style={{ fontWeight:700,fontSize:12,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,marginBottom:10 }}>Dernières activités</div>
              {selectedProspect.activites.slice(0,3).map(a=>(
                <div key={a.id} style={{ fontSize:12,color:"#475569",padding:"6px 0",borderBottom:"1px solid #f1f5f9" }}>
                  <span style={{ color:"#e8a020",fontWeight:700 }}>{a.type}</span> — {a.contenu}
                </div>
              ))}
            </div>
          )}
          <button onClick={()=>openEdit(selectedProspect)} style={{ marginTop:20,width:"100%",background:"#1a3a5c",color:"#fff",border:"none",borderRadius:10,padding:"10px 0",fontWeight:700,fontSize:13,cursor:"pointer" }}>
            ✏️ Modifier
          </button>
        </div>
      )}

      {/* Modal form */}
      {showForm && (
        <div style={{ position:"fixed",inset:0,background:"rgba(10,20,40,0.55)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center" }}
          onClick={e=>{ if(e.target===e.currentTarget) setShowForm(false); }}>
          <div style={{ background:"#fff",borderRadius:20,padding:36,width:"100%",maxWidth:520,boxShadow:"0 20px 60px rgba(0,0,0,0.22)",maxHeight:"90vh",overflowY:"auto" }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:22 }}>{editId?"✏️ Modifier":"➕ Nouveau prospect"}</h2>
              <button onClick={()=>setShowForm(false)} style={{ background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#94a3b8" }}>✕</button>
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              {[{label:"Nom complet *",key:"nom",type:"text"},{label:"Email",key:"email",type:"email"},{label:"Téléphone",key:"tel",type:"tel"}].map(({label,key,type})=>(
                <div key={key}>
                  <label style={lbl}>{label}</label>
                  <input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} style={inp} />
                </div>
              ))}
              <div>
                <label style={lbl}>Formation</label>
                <select value={form.formation} onChange={e=>setForm({...form,formation:e.target.value})} style={inp}>
                  {FORMATIONS.map(f=><option key={f}>{f}</option>)}
                </select>
              </div>
              <div style={{ display:"flex",gap:12 }}>
                <div style={{ flex:1 }}>
                  <label style={lbl}>Statut</label>
                  <select value={form.statut} onChange={e=>setForm({...form,statut:e.target.value})} style={inp}>
                    {STATUTS.map(s=><option key={s} value={s}>{STATUT_LABELS[s]}</option>)}
                  </select>
                </div>
                <div style={{ flex:1 }}>
                  <label style={lbl}>Source</label>
                  <select value={form.source} onChange={e=>setForm({...form,source:e.target.value})} style={inp}>
                    {["Site web","Facebook","Instagram","Bouche à oreille","Radio Plus","Autre"].map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={lbl}>Date de contact</label>
                <input type="date" value={form.dateContact} onChange={e=>setForm({...form,dateContact:e.target.value})} style={inp} />
              </div>
              <div>
                <label style={lbl}>Notes</label>
                <textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} style={{ ...inp,resize:"vertical",minHeight:80 }} placeholder="Observations, rappels..." />
              </div>
              <div style={{ display:"flex",gap:10,marginTop:8 }}>
                <button onClick={handleSave} disabled={saving} style={{ flex:1,background:"#1a3a5c",color:"#fff",border:"none",borderRadius:10,padding:"12px 0",fontWeight:700,fontSize:14,cursor:"pointer",opacity:saving?0.7:1 }}>
                  {saving?"Enregistrement...":editId?"💾 Enregistrer":"✅ Créer"}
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
