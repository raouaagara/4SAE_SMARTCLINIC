// src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { patientService, doctorService } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  ResponsiveContainer, LineChart, Line, CartesianGrid,
} from 'recharts';

const COLORS_DARK  = ['#1a73c8','#0f9b8e','#8b5cf6','#f59e0b','#10b981','#ef4444'];
const COLORS_LIGHT = ['#1557a0','#0d7a6f','#7c3aed','#d97706','#059669','#dc2626'];

const EVOLUTION_DATA = [
  { mois:'Sep', patients:2,  medecins:3  },
  { mois:'Oct', patients:5,  medecins:4  },
  { mois:'Nov', patients:8,  medecins:6  },
  { mois:'Dec', patients:10, medecins:7  },
  { mois:'Jan', patients:14, medecins:9  },
  { mois:'Fev', patients:18, medecins:10 },
  { mois:'Mar', patients:24, medecins:11 },
  { mois:'Avr', patients:28, medecins:12 },
];

// Activite reelle calculee depuis les donnees
const getActivityLog = (patients, doctors) => {
  const logs = [];
  patients.slice(-3).reverse().forEach(p => {
    logs.push({ icon:'👤', msg:`Patient enregistre : ${p.firstName} ${p.lastName}`, time:'Recent', color:'#1a73c8' });
  });
  patients.filter(p => !p.doctorId).forEach(p => {
    logs.push({ icon:'⚠️', msg:`Patient sans medecin : ${p.firstName} ${p.lastName}`, time:'En attente', color:'#f59e0b' });
  });
  doctors.filter(d => d.patientCount >= 3).forEach(d => {
    logs.push({ icon:'🔥', msg:`Dr. ${d.lastName} surcharge (${d.patientCount} patients)`, time:'Alerte', color:'#ef4444' });
  });
  if (logs.length === 0) {
    logs.push({ icon:'✅', msg:'Aucune activite recente a signaler', time:'Maintenant', color:'#10b981' });
  }
  return logs.slice(0, 8);
};

export default function AdminDashboard() {
  const [patients,       setPatients]       = useState([]);
  const [doctors,        setDoctors]        = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [dark,           setDark]           = useState(true);
  const [activeSection,  setActiveSection]  = useState('overview');
  const [assignModal,    setAssignModal]    = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [assignSuccess,  setAssignSuccess]  = useState(null);

  useEffect(() => {
    Promise.all([patientService.getAll(), doctorService.getAll()])
      .then(([p, d]) => { setPatients(p.data); setDoctors(d.data); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const COLORS = dark ? COLORS_DARK : COLORS_LIGHT;

  const t = dark ? {
    bg:'#060f1a', card:'#0d1f35', cardBorder:'#1a3a5c',
    cardHover:'#112542', text:'#e8f4fd', textMuted:'#7fa8cc', textSub:'#4a7090',
    accent:'#1a73c8', accentLight:'rgba(26,115,200,0.15)', accentBorder:'rgba(26,115,200,0.3)',
    teal:'#0f9b8e', tealLight:'rgba(15,155,142,0.15)',
    purple:'#8b5cf6', purpleLight:'rgba(139,92,246,0.15)',
    amber:'#f59e0b', amberLight:'rgba(245,158,11,0.15)',
    green:'#10b981', greenLight:'rgba(16,185,129,0.15)',
    red:'#ef4444', redLight:'rgba(239,68,68,0.15)',
    tooltipBg:'#0a1828', gridStroke:'#1a3a5c', axisColor:'#4a7090',
    toggleBg:'#1a73c8', shadow:'0 4px 24px rgba(0,0,0,0.4)',
    overlay:'rgba(0,0,0,0.7)',
  } : {
    bg:'#f0f6ff', card:'#ffffff', cardBorder:'#c8dff5',
    cardHover:'#f0f6ff', text:'#0a2540', textMuted:'#4a6080', textSub:'#94a3b8',
    accent:'#1557a0', accentLight:'#e8f4fd', accentBorder:'#b5d4f4',
    teal:'#0d7a6f', tealLight:'#e0f5f3',
    purple:'#7c3aed', purpleLight:'#ede9fe',
    amber:'#d97706', amberLight:'#fef3c7',
    green:'#059669', greenLight:'#d1fae5',
    red:'#dc2626', redLight:'#fee2e2',
    tooltipBg:'#ffffff', gridStroke:'#e8f0fa', axisColor:'#94a3b8',
    toggleBg:'#1557a0', shadow:'0 4px 24px rgba(10,37,64,0.08)',
    overlay:'rgba(0,0,0,0.4)',
  };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:dark?'#060f1a':'#f0f6ff', flexDirection:'column', gap:16 }}>
      <div style={{ width:48, height:48, border:`3px solid ${dark?'#1a3a5c':'#c8dff5'}`, borderTopColor:'#1a73c8', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <p style={{ color:dark?'#7fa8cc':'#4a6080', fontSize:14 }}>Chargement...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:dark?'#060f1a':'#f0f6ff' }}>
      <div style={{ background:dark?'#0d1f35':'#fff', border:'1px solid #ef4444', borderRadius:16, padding:'32px 40px', color:'#ef4444' }}>
        Erreur : {error}
      </div>
    </div>
  );

  const activePatients     = patients.filter(p => p.status === 'ACTIVE').length;
  const activeDoctors      = doctors.filter(d => d.status === 'ACTIVE').length;
  const unassignedPatients = patients.filter(p => !p.doctorId);
  const overloadedDoctors  = doctors.filter(d => d.patientCount >= 3);
  const alertCount         = unassignedPatients.length + overloadedDoctors.length;

  const specialityData = doctors.reduce((acc, d) => {
    const found = acc.find(x => x.name === d.speciality);
    if (found) found.value++; else acc.push({ name: d.speciality, value: 1 });
    return acc;
  }, []);

  const patientStatusData = [
    { name:'Actifs',   value: patients.filter(p => p.status==='ACTIVE').length   },
    { name:'Inactifs', value: patients.filter(p => p.status==='INACTIVE').length },
    { name:'Archives', value: patients.filter(p => p.status==='ARCHIVED').length },
  ].filter(x => x.value > 0);

  const doctorLoadData = doctors.slice(0,8).map(d => ({
    name: `Dr. ${d.lastName}`,
    patients: d.patientCount,
  }));

  const kpis = [
    { icon:'👥', num:patients.length,  label:'Total Patients',    sub:`${activePatients} actifs`,  color:t.accent, bg:t.accentLight, border:t.accentBorder, trend:'+3 ce mois' },
    { icon:'🩺', num:doctors.length,   label:'Total Medecins',    sub:`${activeDoctors} actifs`,   color:t.teal,   bg:t.tealLight,   border:'rgba(15,155,142,0.3)', trend:'+1 ce mois' },
    { icon:'🔗', num:patients.filter(p=>p.doctorId).length, label:'Patients assignes', sub:'a un medecin', color:t.purple, bg:t.purpleLight, border:'rgba(139,92,246,0.3)', trend:`${unassignedPatients.length} en attente` },
    { icon:'📊', num:doctors.length>0?Math.round(patients.length/doctors.length*10)/10:0, label:'Patients/Medecin', sub:'ratio moyen', color:t.amber, bg:t.amberLight, border:'rgba(245,158,11,0.3)', trend:'ratio cible: 5' },
    { icon:'⚠️', num:alertCount, label:'Alertes actives', sub:'necessitent action', color:t.red, bg:t.redLight, border:'rgba(239,68,68,0.3)', trend:`${unassignedPatients.length} non assignes` },
  ];

  const handleAssign = async () => {
    if (!selectedDoctor || !assignModal) return;
    try {
      await patientService.update(assignModal.id, { ...assignModal, doctorId: parseInt(selectedDoctor) });
      setPatients(prev => prev.map(p => p.id === assignModal.id ? { ...p, doctorId: parseInt(selectedDoctor) } : p));
      setAssignSuccess(assignModal.firstName);
      setAssignModal(null);
      setSelectedDoctor('');
      setTimeout(() => setAssignSuccess(null), 3000);
    } catch(e) { alert('Erreur : ' + e.message); }
  };

  const sections = [
    { key:'overview',   label:'Vue globale',  icon:'◈' },
    { key:'alerts',     label:'Alertes',      icon:'⚠️', badge: alertCount },
    { key:'evolution',  label:'Evolution',    icon:'📈' },
    { key:'activity',   label:'Activite',     icon:'🕐' },
    { key:'unassigned', label:'Non assignes', icon:'👤', badge: unassignedPatients.length },
  ];

  return (
    <div style={{ background:t.bg, minHeight:'100vh', padding:'28px 32px', fontFamily:"'DM Sans', sans-serif", transition:'background 0.3s' }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse   { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        @keyframes blink   { 0%,100% { opacity:1; } 50% { opacity:0; } }
        .ad-section-btn { cursor:pointer; display:flex; align-items:center; gap:8px; padding:9px 16px; border-radius:10px; border:none; font-size:13px; font-weight:500; transition:all 0.15s; font-family:'DM Sans',sans-serif; white-space:nowrap; }
        .ad-action-btn  { cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:8px 16px; border-radius:8px; border:none; font-size:13px; font-weight:500; font-family:'DM Sans',sans-serif; transition:all 0.15s; }
        .ad-action-btn:hover { opacity:0.85; transform:translateY(-1px); }
      `}</style>

      {/* HEADER */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:16 }}>
        <div>
          <h1 style={{ fontFamily:"'DM Serif Display', serif", fontSize:28, color:t.text, fontWeight:400, marginBottom:6 }}>
            Tableau de bord
          </h1>
          <p style={{ fontSize:14, color:t.textMuted }}>Vue globale du systeme de sante</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          {assignSuccess && (
            <span style={{ background:t.greenLight, color:t.green, padding:'8px 16px', borderRadius:20, fontSize:13, fontWeight:500 }}>
              ✓ {assignSuccess} assigne avec succes
            </span>
          )}
          <button onClick={() => setDark(!dark)} style={{ display:'flex', alignItems:'center', gap:10, background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:12, padding:'10px 16px', cursor:'pointer', color:t.textMuted, fontSize:13, fontWeight:500, fontFamily:"'DM Sans', sans-serif" }}>
            <span>{dark ? '☀️' : '🌙'}</span>
            {dark ? 'Mode clair' : 'Mode sombre'}
            <div style={{ width:36, height:20, borderRadius:10, background:t.toggleBg, position:'relative' }}>
              <div style={{ position:'absolute', top:3, left:dark?18:3, width:14, height:14, borderRadius:'50%', background:'#fff', transition:'left 0.25s' }} />
            </div>
          </button>
        </div>
      </div>

      {/* ✅ BANNIERE ALERTE patients non assignes */}
      {unassignedPatients.length > 0 && (
        <div style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.4)',
          borderRadius:12, padding:'12px 20px', marginBottom:18,
          display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:20, animation:'blink 1.5s infinite' }}>🚨</span>
            <div>
              <span style={{ fontWeight:600, color:'#ef4444', fontSize:14 }}>
                {unassignedPatients.length} patient(s) sans medecin assigne
              </span>
              <span style={{ fontSize:12, color:t.textMuted, marginLeft:10 }}>
                Action requise
              </span>
            </div>
          </div>
          <button onClick={() => setActiveSection('alerts')}
            style={{ padding:'7px 16px', borderRadius:8, border:'none',
              background:'#ef4444', color:'white', fontSize:12, fontWeight:500,
              cursor:'pointer', fontFamily:"'DM Sans', sans-serif" }}>
            Voir les alertes →
          </button>
        </div>
      )}

      {/* NAVIGATION SECTIONS */}
      <div style={{ display:'flex', gap:6, marginBottom:24, background:t.card, padding:6, borderRadius:14, border:`1px solid ${t.cardBorder}`, flexWrap:'wrap' }}>
        {sections.map(s => (
          <button key={s.key} className="ad-section-btn"
            onClick={() => setActiveSection(s.key)}
            style={{ background: activeSection===s.key ? t.accent : 'transparent', color: activeSection===s.key ? 'white' : t.textMuted }}>
            {s.icon} {s.label}
            {s.badge > 0 && (
              <span style={{ background: activeSection===s.key ? 'rgba(255,255,255,0.3)' : t.red, color:'white', fontSize:10, fontWeight:700, padding:'1px 7px', borderRadius:20, marginLeft:2, animation: activeSection!==s.key ? 'pulse 1.5s infinite' : 'none' }}>
                {s.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* KPI CARDS */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:24 }}>
        {kpis.map((k, i) => (
          <div key={i} style={{ background:t.card, border:`1px solid ${k.border}`, borderRadius:16, padding:'18px 20px', boxShadow:t.shadow, animation:'fadeIn 0.3s ease', animationDelay:`${i*0.05}s` }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <div style={{ width:40, height:40, borderRadius:10, background:k.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>
                {k.icon}
              </div>
              <div style={{ fontSize:11, fontWeight:500, color:t.textMuted, textTransform:'uppercase', letterSpacing:'0.6px', lineHeight:1.3 }}>{k.label}</div>
            </div>
            <div style={{ fontSize:32, fontWeight:600, color:k.color, lineHeight:1, marginBottom:4 }}>{k.num}</div>
            <div style={{ fontSize:11, color:t.textSub, marginBottom:4 }}>{k.sub}</div>
            <div style={{ fontSize:11, color:k.color, fontWeight:500 }}>{k.trend}</div>
          </div>
        ))}
      </div>

      {/* SECTION VUE GLOBALE */}
      {activeSection === 'overview' && (
        <div style={{ animation:'fadeIn 0.3s ease' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
            <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>Charge par medecin</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={doctorLoadData} barSize={28}>
                  <XAxis dataKey="name" tick={{ fontSize:11, fill:t.axisColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize:11, fill:t.axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background:t.tooltipBg, border:`1px solid ${t.cardBorder}`, borderRadius:10, color:t.text, fontSize:13 }} cursor={{ fill:t.accentLight }} />
                  <Bar dataKey="patients" fill={t.accent} radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>Statuts patients</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={patientStatusData} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`} labelLine={{ stroke:t.textSub }}>
                    {patientStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background:t.tooltipBg, border:`1px solid ${t.cardBorder}`, borderRadius:10, color:t.text, fontSize:13 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>Specialites medicales</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={specialityData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                    dataKey="value" label={({ name, value }) => `${name} (${value})`} labelLine={{ stroke:t.textSub }}>
                    {specialityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background:t.tooltipBg, border:`1px solid ${t.cardBorder}`, borderRadius:10, color:t.text, fontSize:13 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>Medecins recents</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {doctors.slice(0,6).map(d => (
                  <div key={d.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', borderRadius:12, background:t.cardHover, border:`1px solid ${t.cardBorder}` }}>
                    <div style={{ width:38, height:38, borderRadius:10, background:t.tealLight, color:t.teal, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:600, flexShrink:0 }}>
                      {d.firstName[0]}{d.lastName[0]}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:500, color:t.text, marginBottom:2 }}>Dr. {d.firstName} {d.lastName}</div>
                      <div style={{ fontSize:12, color:t.textMuted }}>{d.speciality} · {d.patientCount} patients</div>
                    </div>
                    <span style={{ fontSize:11, fontWeight:500, padding:'3px 10px', borderRadius:20, background:d.status==='ACTIVE'?t.greenLight:t.amberLight, color:d.status==='ACTIVE'?t.green:t.amber }}>
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION ALERTES */}
      {activeSection === 'alerts' && (
        <div style={{ animation:'fadeIn 0.3s ease', display:'flex', flexDirection:'column', gap:16 }}>
          {unassignedPatients.length > 0 && (
            <div style={{ background:t.card, border:`1px solid rgba(239,68,68,0.4)`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
                <div style={{ width:40, height:40, borderRadius:10, background:t.redLight, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>⚠️</div>
                <div>
                  <h3 style={{ fontSize:15, fontWeight:600, color:t.red, margin:0 }}>Patients sans medecin assigne</h3>
                  <p style={{ fontSize:12, color:t.textMuted, margin:0, marginTop:2 }}>{unassignedPatients.length} patient(s) necessitent une assignation</p>
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {unassignedPatients.map(p => (
                  <div key={p.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:12, background:t.redLight, border:`1px solid rgba(239,68,68,0.2)` }}>
                    <div style={{ width:38, height:38, borderRadius:10, background:'rgba(239,68,68,0.2)', color:t.red, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:600, flexShrink:0 }}>
                      {p.firstName[0]}{p.lastName[0]}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, color:t.text }}>{p.firstName} {p.lastName}</div>
                      <div style={{ fontSize:12, color:t.textMuted }}>{p.email} · {p.status}</div>
                    </div>
                    <button className="ad-action-btn" onClick={() => setAssignModal(p)} style={{ background:t.accent, color:'white' }}>
                      🔗 Assigner un medecin
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {overloadedDoctors.length > 0 && (
            <div style={{ background:t.card, border:`1px solid rgba(245,158,11,0.4)`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
                <div style={{ width:40, height:40, borderRadius:10, background:t.amberLight, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🔥</div>
                <div>
                  <h3 style={{ fontSize:15, fontWeight:600, color:t.amber, margin:0 }}>Medecins surcharges</h3>
                  <p style={{ fontSize:12, color:t.textMuted, margin:0, marginTop:2 }}>{overloadedDoctors.length} medecin(s) avec >= 3 patients</p>
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {overloadedDoctors.map(d => (
                  <div key={d.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:12, background:t.amberLight, border:`1px solid rgba(245,158,11,0.2)` }}>
                    <div style={{ width:38, height:38, borderRadius:10, background:'rgba(245,158,11,0.2)', color:t.amber, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:600, flexShrink:0 }}>
                      {d.firstName[0]}{d.lastName[0]}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, color:t.text }}>Dr. {d.firstName} {d.lastName}</div>
                      <div style={{ fontSize:12, color:t.textMuted }}>{d.speciality}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:18, fontWeight:700, color:t.amber }}>{d.patientCount}</div>
                      <div style={{ fontSize:11, color:t.textMuted }}>patients</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {alertCount === 0 && (
            <div style={{ textAlign:'center', padding:'60px 24px', background:t.card, borderRadius:16, border:`1px solid ${t.cardBorder}` }}>
              <div style={{ fontSize:48, marginBottom:16 }}>✅</div>
              <h3 style={{ color:t.green, fontSize:18, fontWeight:500, marginBottom:8 }}>Aucune alerte active</h3>
              <p style={{ color:t.textMuted, fontSize:14 }}>Tous les patients sont assignes et aucun medecin n'est surcharge.</p>
            </div>
          )}
        </div>
      )}

      {/* SECTION EVOLUTION */}
      {activeSection === 'evolution' && (
        <div style={{ animation:'fadeIn 0.3s ease', display:'flex', flexDirection:'column', gap:16 }}>
          <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
            <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>📈 Evolution des inscriptions</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={EVOLUTION_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} />
                <XAxis dataKey="mois" tick={{ fontSize:12, fill:t.axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize:12, fill:t.axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background:t.tooltipBg, border:`1px solid ${t.cardBorder}`, borderRadius:10, color:t.text, fontSize:13 }} />
                <Line type="monotone" dataKey="patients" stroke={t.accent} strokeWidth={2.5} dot={{ r:5, fill:t.accent }} activeDot={{ r:7 }} name="Patients" />
                <Line type="monotone" dataKey="medecins" stroke={t.teal} strokeWidth={2.5} dot={{ r:5, fill:t.teal }} activeDot={{ r:7 }} name="Medecins" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>📅 Cette semaine</h3>
              {[
                { label:'Nouveaux patients',   val:'+'+patients.slice(-7).length, color:t.accent },
                { label:'Patients assignes',   val:patients.filter(p=>p.doctorId).length+'', color:t.green },
                { label:'Non assignes',        val:unassignedPatients.length+'', color:t.red },
                { label:'Alertes actives',     val:alertCount+'', color:t.amber },
              ].map((s,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom: i<3 ? `1px solid ${t.cardBorder}` : 'none' }}>
                  <span style={{ fontSize:13, color:t.textMuted }}>{s.label}</span>
                  <span style={{ fontSize:16, fontWeight:600, color:s.color }}>{s.val}</span>
                </div>
              ))}
            </div>
            <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:20 }}>📊 Taux d'occupation medecins</h3>
              {doctors.slice(0,5).map(d => {
                const pct = Math.min(100, Math.round((d.patientCount / 5) * 100));
                const barColor = pct >= 80 ? t.red : pct >= 60 ? t.amber : t.green;
                return (
                  <div key={d.id} style={{ marginBottom:14 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:t.textMuted, marginBottom:5 }}>
                      <span>Dr. {d.lastName}</span>
                      <span style={{ color:barColor, fontWeight:600 }}>{pct}%</span>
                    </div>
                    <div style={{ height:6, background:t.cardBorder, borderRadius:4, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:barColor, borderRadius:4, transition:'width 0.8s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION ACTIVITE (donnees reelles) */}
      {activeSection === 'activity' && (
        <div style={{ animation:'fadeIn 0.3s ease' }}>
          <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
            <h3 style={{ fontSize:15, fontWeight:500, color:t.text, marginBottom:24 }}>🕐 Journal d'activite recente</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
              {getActivityLog(patients, doctors).map((log, i, arr) => (
                <div key={i} style={{ display:'flex', gap:16, paddingBottom:20, position:'relative' }}>
                  {i < arr.length-1 && (
                    <div style={{ position:'absolute', left:19, top:40, bottom:0, width:2, background:t.cardBorder }} />
                  )}
                  <div style={{ width:40, height:40, borderRadius:'50%', background:`${log.color}22`, border:`2px solid ${log.color}44`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0, zIndex:1 }}>
                    {log.icon}
                  </div>
                  <div style={{ flex:1, paddingTop:8 }}>
                    <div style={{ fontSize:14, color:t.text, fontWeight:500, marginBottom:3 }}>{log.msg}</div>
                    <div style={{ fontSize:12, color:t.textMuted }}>{log.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION NON ASSIGNES */}
      {activeSection === 'unassigned' && (
        <div style={{ animation:'fadeIn 0.3s ease' }}>
          <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:16, padding:24, boxShadow:t.shadow }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <h3 style={{ fontSize:15, fontWeight:500, color:t.text, margin:0 }}>👤 Patients sans medecin assigne</h3>
              <span style={{ background:t.redLight, color:t.red, padding:'4px 14px', borderRadius:20, fontSize:12, fontWeight:600 }}>
                {unassignedPatients.length} en attente
              </span>
            </div>
            {unassignedPatients.length === 0 ? (
              <div style={{ textAlign:'center', padding:'48px 24px', color:t.textMuted }}>
                <div style={{ fontSize:40, marginBottom:12 }}>✅</div>
                <div style={{ fontWeight:500, color:t.green }}>Tous les patients sont assignes !</div>
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px,1fr))', gap:12 }}>
                {unassignedPatients.map(p => (
                  <div key={p.id} style={{ background:t.cardHover, border:`1px solid ${t.cardBorder}`, borderRadius:14, padding:'16px 18px' }}>
                    <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:12 }}>
                      <div style={{ width:44, height:44, borderRadius:12, background:t.accentLight, color:t.accent, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:600, flexShrink:0 }}>
                        {p.firstName[0]}{p.lastName[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight:600, color:t.text, fontSize:14 }}>{p.firstName} {p.lastName}</div>
                        <div style={{ fontSize:12, color:t.textMuted }}>{p.email}</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
                      {p.cin && <span style={{ fontSize:11, background:t.accentLight, color:t.accent, padding:'2px 10px', borderRadius:20 }}>CIN: {p.cin}</span>}
                      <span style={{ fontSize:11, background:t.amberLight, color:t.amber, padding:'2px 10px', borderRadius:20 }}>Non assigne</span>
                    </div>
                    <button className="ad-action-btn" onClick={() => setAssignModal(p)}
                      style={{ background:t.accent, color:'white', width:'100%', justifyContent:'center' }}>
                      🔗 Assigner un medecin
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL ASSIGNATION */}
      {assignModal && (
        <div style={{ position:'fixed', inset:0, background:t.overlay, display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}
          onClick={e => { if(e.target === e.currentTarget) setAssignModal(null); }}>
          <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:20, padding:32, width:420, boxShadow:'0 24px 80px rgba(0,0,0,0.5)', animation:'fadeIn 0.2s ease' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <h3 style={{ fontSize:17, fontWeight:600, color:t.text, margin:0 }}>🔗 Assigner un medecin</h3>
              <button onClick={() => setAssignModal(null)} style={{ background:'none', border:'none', cursor:'pointer', color:t.textMuted, fontSize:22 }}>×</button>
            </div>
            <div style={{ background:t.cardHover, border:`1px solid ${t.cardBorder}`, borderRadius:12, padding:'14px 16px', marginBottom:20 }}>
              <div style={{ fontSize:13, color:t.textMuted, marginBottom:4 }}>Patient</div>
              <div style={{ fontSize:15, fontWeight:600, color:t.text }}>{assignModal.firstName} {assignModal.lastName}</div>
              <div style={{ fontSize:12, color:t.textMuted }}>{assignModal.email}</div>
            </div>
            <div style={{ marginBottom:20 }}>
              <label style={{ display:'block', fontSize:13, color:t.textMuted, marginBottom:8 }}>Choisir un medecin</label>
              <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}
                style={{ width:'100%', background:t.cardHover, border:`1px solid ${t.cardBorder}`, color:t.text, padding:'11px 14px', borderRadius:10, fontSize:14, outline:'none', fontFamily:"'DM Sans', sans-serif", cursor:'pointer' }}>
                <option value="">-- Selectionner --</option>
                {doctors.filter(d => d.status==='ACTIVE').map(d => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.firstName} {d.lastName} - {d.speciality} ({d.patientCount} patients)
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setAssignModal(null)} className="ad-action-btn"
                style={{ flex:1, background:'none', color:t.textMuted, border:`1px solid ${t.cardBorder}`, justifyContent:'center' }}>
                Annuler
              </button>
              <button onClick={handleAssign} disabled={!selectedDoctor} className="ad-action-btn"
                style={{ flex:2, background:selectedDoctor?t.accent:t.cardBorder, color:selectedDoctor?'white':t.textMuted, justifyContent:'center', cursor:selectedDoctor?'pointer':'not-allowed' }}>
                Confirmer l'assignation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}