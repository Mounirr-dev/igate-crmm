import { useState, useEffect } from "react";
import { statsService } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";

const STATUT_COLORS = { NOUVEAU:"#6366f1",CONTACTE:"#e8a020",INSCRIT:"#2ecc8a",EN_COURS:"#1a3a5c",DIPLOME:"#10b981",ABANDONNE:"#e05c5c" };
const STATUT_LABELS = { NOUVEAU:"Nouveau",CONTACTE:"Contacté",INSCRIT:"Inscrit",EN_COURS:"En cours",DIPLOME:"Diplômé",ABANDONNE:"Abandonné" };

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsService.dashboard().then(res => setStats(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding:40,textAlign:"center",color:"#64748b" }}>⏳ Chargement...</div>;
  if (!stats) return <div style={{ padding:40,color:"#e05c5c" }}>Erreur de chargement</div>;

  const taux_inscription = stats.total ? Math.round((stats.parStatut.find(s=>s.statut==="INSCRIT")?.count||0)/stats.total*100) : 0;
  const taux_diplome = stats.total ? Math.round((stats.parStatut.find(s=>s.statut==="DIPLOME")?.count||0)/stats.total*100) : 0;

  return (
    <div style={{ padding:32 }}>
      <h1 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",fontSize:28,marginBottom:8 }}>Statistiques</h1>
      <p style={{ color:"#64748b",fontSize:14,marginBottom:28 }}>Analyse complète de votre pipeline</p>

      {/* Taux clés */}
      <div style={{ display:"flex",gap:16,marginBottom:28,flexWrap:"wrap" }}>
        {[
          { label:"Taux d'inscription",value:`${taux_inscription}%`,color:"#2ecc8a",desc:"Prospects convertis en inscrits" },
          { label:"Taux de diplomation",value:`${taux_diplome}%`,color:"#e8a020",desc:"Inscrits devenus diplômés" },
          { label:"Total suivi",value:stats.total,color:"#1a3a5c",desc:"Prospects dans le CRM" },
          { label:"Sources actives",value:stats.parSource.length,color:"#6366f1",desc:"Canaux d'acquisition utilisés" },
        ].map(k=>(
          <div key={k.label} style={{ background:"#fff",borderRadius:16,padding:"20px 24px",borderLeft:`5px solid ${k.color}`,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",flex:"1 1 200px" }}>
            <div style={{ fontSize:32,fontWeight:800,color:k.color,fontFamily:"'Playfair Display',serif" }}>{k.value}</div>
            <div style={{ fontSize:14,fontWeight:700,color:"#1e293b",marginBottom:4 }}>{k.label}</div>
            <div style={{ fontSize:12,color:"#94a3b8" }}>{k.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20 }}>
        {/* Statuts */}
        <div style={{ background:"#fff",borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",marginBottom:20 }}>Répartition par statut</h3>
          {stats.parStatut.map(s=>{
            const pct = stats.total ? Math.round(s.count/stats.total*100) : 0;
            return (
              <div key={s.statut} style={{ marginBottom:14 }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                  <span style={{ fontWeight:600,color:STATUT_COLORS[s.statut]||"#94a3b8",fontSize:13 }}>{STATUT_LABELS[s.statut]||s.statut}</span>
                  <span style={{ color:"#64748b",fontSize:13 }}>{s.count} ({pct}%)</span>
                </div>
                <div style={{ background:"#f1f5f9",borderRadius:20,height:10,overflow:"hidden" }}>
                  <div style={{ background:STATUT_COLORS[s.statut]||"#94a3b8",width:`${pct}%`,height:"100%",borderRadius:20,transition:"width 0.6s ease" }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Sources */}
        <div style={{ background:"#fff",borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",marginBottom:20 }}>Sources d'acquisition</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={stats.parSource.map(s=>({name:s.source,value:s.count}))} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({name,value})=>`${name}: ${value}`}>
                {stats.parSource.map((_,i)=>(
                  <Cell key={i} fill={["#1a3a5c","#e8a020","#2ecc8a","#6366f1","#e05c5c","#10b981"][i%6]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:20 }}>
        {/* Formations */}
        <div style={{ background:"#fff",borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",marginBottom:20 }}>Top Formations</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.parFormation.map(f=>({name:f.formation.replace("TS ","").replace("Technicien ","").slice(0,22),count:f.count}))} layout="vertical">
              <XAxis type="number" tick={{fontSize:11}} />
              <YAxis type="category" dataKey="name" tick={{fontSize:10}} width={120} />
              <Tooltip />
              <Bar dataKey="count" fill="#1a3a5c" radius={[0,6,6,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tendance */}
        <div style={{ background:"#fff",borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif",color:"#1a3a5c",marginBottom:20 }}>Tendance mensuelle</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={stats.tendanceMensuelle}>
              <XAxis dataKey="mois" tick={{fontSize:11}} />
              <YAxis tick={{fontSize:11}} />
              <Tooltip />
              <Line type="monotone" dataKey="count" name="Prospects" stroke="#e8a020" strokeWidth={3} dot={{fill:"#e8a020",r:5}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
