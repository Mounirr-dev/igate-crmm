import { useState, useEffect } from "react";
import { prospectsService } from "../services/api";

const STATUTS = ["NOUVEAU","CONTACTE","INSCRIT","EN_COURS","DIPLOME","ABANDONNE"];
const STATUT_LABELS = { NOUVEAU:"Nouveau",CONTACTE:"Contacté",INSCRIT:"Inscrit",EN_COURS:"En cours",DIPLOME:"Diplômé",ABANDONNE:"Abandonné" };
const STATUT_COLORS = { NOUVEAU:"#6366f1",CONTACTE:"#e8a020",INSCRIT:"#2ecc8a",EN_COURS:"#1a3a5c",DIPLOME:"#10b981",ABANDONNE:"#e05c5c" };

export default function Kanban() {
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragId, setDragId] = useState(null);
  const [draggingOver, setDraggingOver] = useState(null);

  useEffect(() => {
    prospectsService.getAll({ limit: 200 })
      .then(res => setProspects(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDrop = async (newStatut) => {
    if (!dragId || dragId === null) return;
    const prev = prospects.find(p => p.id === dragId)?.statut;
    if (prev === newStatut) { setDragId(null); setDraggingOver(null); return; }

    setProspects(ps => ps.map(p => p.id === dragId ? { ...p, statut: newStatut } : p));
    try {
      await prospectsService.updateStatut(dragId, newStatut);
    } catch {
      setProspects(ps => ps.map(p => p.id === dragId ? { ...p, statut: prev } : p));
    }
    setDragId(null);
    setDraggingOver(null);
  };

  if (loading) return <div style={{ padding:40,textAlign:"center",color:"#64748b" }}>⏳ Chargement...</div>;

  return (
    <div style={{ padding:32 }}>
      <h1 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:28,marginBottom:8 }}>Kanban</h1>
      <p style={{ color:"#64748b",fontSize:14,marginBottom:28 }}>Glissez les prospects pour changer leur statut</p>

      <div style={{ display:"flex",gap:14,overflowX:"auto",paddingBottom:16 }}>
        {STATUTS.map(statut => {
          const cols = prospects.filter(p => p.statut === statut);
          const isOver = draggingOver === statut;
          return (
            <div key={statut}
              onDragOver={e => { e.preventDefault(); setDraggingOver(statut); }}
              onDragLeave={() => setDraggingOver(null)}
              onDrop={() => handleDrop(statut)}
              style={{
                background: isOver ? STATUT_COLORS[statut]+"18" : "#f8fafc",
                borderRadius:14, minWidth:200, maxWidth:230, flex:"1 1 200px",
                padding:"14px 10px",
                border:`2px ${isOver?"dashed":"solid"} ${STATUT_COLORS[statut]}${isOver?"":"33"}`,
                transition:"all 0.15s",
              }}>
              <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:14,borderBottom:`2px solid ${STATUT_COLORS[statut]}`,paddingBottom:10 }}>
                <span style={{ background:STATUT_COLORS[statut],color:"#fff",borderRadius:8,padding:"2px 9px",fontSize:12,fontWeight:700 }}>{cols.length}</span>
                <span style={{ fontWeight:700,color:STATUT_COLORS[statut],fontSize:13 }}>{STATUT_LABELS[statut]}</span>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                {cols.map(p => (
                  <div key={p.id} draggable
                    onDragStart={() => setDragId(p.id)}
                    onDragEnd={() => { setDragId(null); setDraggingOver(null); }}
                    style={{
                      background:"#fff", borderRadius:10, padding:"12px 13px",
                      boxShadow:"0 1px 6px rgba(0,0,0,0.08)",
                      cursor:"grab", borderLeft:`3px solid ${STATUT_COLORS[p.statut]}`,
                      opacity: dragId===p.id ? 0.5 : 1,
                      transition:"transform 0.15s",
                    }}
                    onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px) scale(1.01)"}
                    onMouseLeave={e=>e.currentTarget.style.transform="none"}
                  >
                    <div style={{ fontWeight:700,fontSize:13,color:"#1a3a5c",marginBottom:3 }}>{p.nom}</div>
                    <div style={{ fontSize:11,color:"#64748b",marginBottom:5 }}>
                      {p.formation?.replace("TS ","").replace("Technicien ","").replace("Qualification ","").slice(0,28)}
                    </div>
                    <div style={{ fontSize:11,color:"#94a3b8" }}>📞 {p.tel||"—"}</div>
                    {p.source && <div style={{ fontSize:10,color:"#cbd5e1",marginTop:4 }}>via {p.source}</div>}
                  </div>
                ))}
                {cols.length === 0 && (
                  <div style={{ textAlign:"center",color:"#cbd5e1",fontSize:12,padding:"20px 0",border:"2px dashed #e2e8f0",borderRadius:8 }}>
                    Déposer ici
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
