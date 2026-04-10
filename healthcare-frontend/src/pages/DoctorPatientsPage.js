// src/pages/DoctorPatientsPage.js
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { patientService, doctorService, dossierService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_LABEL = { ACTIVE: 'Actif', INACTIVE: 'Inactif', ARCHIVED: 'Archivé' };
const BLOOD_TYPE_LABEL = {
  A_POSITIVE:'A+', A_NEGATIVE:'A-', B_POSITIVE:'B+', B_NEGATIVE:'B-',
  AB_POSITIVE:'AB+', AB_NEGATIVE:'AB-', O_POSITIVE:'O+', O_NEGATIVE:'O-',
};
const BLOOD_TYPES = Object.entries(BLOOD_TYPE_LABEL);

function calcAge(birthDate) {
  if (!birthDate) return null;
  return Math.floor((Date.now() - new Date(birthDate).getTime()) / (1000*60*60*24*365.25));
}

const emptyForm = {
  firstName:'', lastName:'', cin:'', email:'', phone:'',
  birthDate:'', address:'', status:'ACTIVE', bloodType:'', allergies:'', antecedents:'',
};

// ══════════════════════════════════════════════
//  MODAL DOSSIER MÉDICAL
// ══════════════════════════════════════════════
function DossierModal({ patient, doctorInfo, onClose }) {
  const [tab,           setTab]           = useState('ordonnances');
  const [ordonnances,   setOrdonnances]   = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [documents,     setDocuments]     = useState([]);
  const [suivi,         setSuivi]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [showOrdForm,   setShowOrdForm]   = useState(false);
  const [showSuiviForm, setShowSuiviForm] = useState(false);
  const [ordForm,       setOrdForm]       = useState({ medicament:'', posologie:'', duree:'', datePrescription:'', renouvellable:false });
  const [suiviForm,     setSuiviForm]     = useState({ date:'', poids:'', tension:'', glycemie:'', notes:'' });
  const [saving,        setSaving]        = useState(false);

  useEffect(() => { loadDossier(); }, [patient.id]);

  const loadDossier = async () => {
    setLoading(true);
    try {
      const [o, n, d, s] = await Promise.allSettled([
        dossierService.getOrdonnances(patient.id),
        dossierService.getNotifications(patient.id),
        dossierService.getDocuments(patient.id),
        dossierService.getSuivi(patient.id),
      ]);
      if (o.status==='fulfilled') setOrdonnances(o.value.data||[]);
      if (n.status==='fulfilled') setNotifications(n.value.data||[]);
      if (d.status==='fulfilled') setDocuments(d.value.data||[]);
      if (s.status==='fulfilled') setSuivi(s.value.data||[]);
    } finally { setLoading(false); }
  };

  const createOrdonnance = async () => {
    setSaving(true);
    try {
      await dossierService.createOrdonnance(patient.id, {
        ...ordForm,
        doctorId: doctorInfo?.id,
        medecinNom: `Dr. ${doctorInfo?.firstName} ${doctorInfo?.lastName}`,
        renouvellable: ordForm.renouvellable === true || ordForm.renouvellable === 'true',
      });
      setShowOrdForm(false);
      setOrdForm({ medicament:'', posologie:'', duree:'', datePrescription:'', renouvellable:false });
      loadDossier();
    } catch(e) { alert('Erreur: ' + e.message); }
    finally { setSaving(false); }
  };

  const createSuivi = async () => {
    setSaving(true);
    try {
      await dossierService.addSuivi(patient.id, suiviForm);
      setShowSuiviForm(false);
      setSuiviForm({ date:'', poids:'', tension:'', glycemie:'', notes:'' });
      loadDossier();
    } catch(e) { alert('Erreur: ' + e.message); }
    finally { setSaving(false); }
  };

  const card = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:12, padding:16, marginBottom:10 };
  const inputStyle = { width:'100%', background:'var(--surface)', border:'1px solid var(--border)',
    color:'var(--text)', padding:'8px 10px', borderRadius:8, fontSize:13,
    fontFamily:'var(--font)', boxSizing:'border-box' };
  const tabs = [
    { key:'ordonnances',   label:'💊 Ordonnances',   count: ordonnances.length },
    { key:'suivi',         label:'📊 Suivi santé',   count: suivi.length },
    { key:'documents',     label:'📁 Documents',     count: documents.length },
    { key:'notifications', label:'🔔 Notifications', count: notifications.filter(n=>!n.lu).length },
  ];

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}
        style={{ maxWidth:780, width:'95%', maxHeight:'90vh', overflowY:'auto' }}>

        <div className="modal-header" style={{ borderBottom:'1px solid var(--border)', paddingBottom:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:44, height:44, borderRadius:'50%', background:'var(--accent)',
              color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:700 }}>
              {patient.firstName[0]}{patient.lastName[0]}
            </div>
            <div>
              <h2 style={{ margin:0, fontSize:16 }}>Dossier médical — {patient.firstName} {patient.lastName}</h2>
              <p style={{ margin:0, fontSize:12, color:'var(--text-muted)' }}>
                CIN: {patient.cin} · {calcAge(patient.birthDate) ? calcAge(patient.birthDate)+' ans' : '—'}
                {patient.bloodType && ` · 🩸 ${BLOOD_TYPE_LABEL[patient.bloodType]||patient.bloodType}`}
              </p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ display:'flex', gap:6, padding:'14px 0 0', flexWrap:'wrap' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding:'7px 14px', borderRadius:10, border:'1px solid var(--border)',
              background: tab===t.key ? 'var(--accent)' : 'var(--surface)',
              color: tab===t.key ? 'white' : 'var(--text-muted)',
              fontSize:12, fontWeight:500, cursor:'pointer', fontFamily:'var(--font)',
            }}>
              {t.label}
              {t.count>0 && <span style={{ marginLeft:6, background:tab===t.key?'rgba(255,255,255,0.3)':'var(--accent)',
                color:'white', fontSize:10, padding:'1px 6px', borderRadius:20, fontWeight:700 }}>{t.count}</span>}
            </button>
          ))}
        </div>

        <div style={{ padding:'16px 0' }}>
          {loading && <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Chargement...</div>}

          {/* ORDONNANCES */}
          {!loading && tab==='ordonnances' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                <span style={{ fontSize:13, color:'var(--text-muted)' }}>{ordonnances.length} ordonnance(s)</span>
                <button onClick={() => setShowOrdForm(!showOrdForm)} style={{
                  padding:'7px 14px', borderRadius:8, border:'none',
                  background:'var(--accent)', color:'white', fontSize:12, cursor:'pointer' }}>
                  + Nouvelle ordonnance
                </button>
              </div>
              {showOrdForm && (
                <div style={{ ...card, border:'1px solid rgba(26,115,200,0.4)', marginBottom:16 }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
                    {[
                      { key:'medicament', label:'Médicament *', placeholder:'Paracétamol 500mg', type:'text' },
                      { key:'posologie',  label:'Posologie *',  placeholder:'1 cp 3x/jour',      type:'text' },
                      { key:'duree',      label:'Durée',        placeholder:'7 jours',            type:'text' },
                      { key:'datePrescription', label:'Date prescription', type:'date' },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={{ fontSize:11, color:'var(--text-muted)', display:'block', marginBottom:4 }}>{f.label}</label>
                        <input type={f.type} value={ordForm[f.key]} placeholder={f.placeholder||''}
                          onChange={e=>setOrdForm({...ordForm,[f.key]:e.target.value})} style={inputStyle}/>
                      </div>
                    ))}
                  </div>
                  <label style={{ display:'flex', alignItems:'center', gap:8, fontSize:13, color:'var(--text-muted)', marginBottom:12, cursor:'pointer' }}>
                    <input type="checkbox" checked={ordForm.renouvellable}
                      onChange={e=>setOrdForm({...ordForm,renouvellable:e.target.checked})} style={{ accentColor:'var(--accent)' }}/>
                    Renouvelable
                  </label>
                  <div style={{ display:'flex', gap:8 }}>
                    <button onClick={() => setShowOrdForm(false)} style={{ padding:'7px 14px', borderRadius:8,
                      border:'1px solid var(--border)', background:'none', color:'var(--text-muted)', fontSize:12, cursor:'pointer' }}>
                      Annuler
                    </button>
                    <button onClick={createOrdonnance} disabled={saving||!ordForm.medicament||!ordForm.posologie}
                      style={{ padding:'7px 14px', borderRadius:8, border:'none',
                        background:'var(--accent)', color:'white', fontSize:12, cursor:'pointer' }}>
                      {saving ? '...' : '✓ Enregistrer'}
                    </button>
                  </div>
                </div>
              )}
              {ordonnances.length===0
                ? <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}><div style={{ fontSize:36, marginBottom:8 }}>💊</div>Aucune ordonnance</div>
                : ordonnances.map(o => (
                  <div key={o.id} style={card}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                      <div>
                        <div style={{ fontWeight:600, color:'var(--text)', fontSize:14 }}>{o.medicament}</div>
                        <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4 }}>{o.posologie}</div>
                        {o.duree && <div style={{ fontSize:12, color:'var(--text-muted)' }}>Durée : {o.duree}</div>}
                        {o.datePrescription && <div style={{ fontSize:11, color:'var(--text-sub)', marginTop:4 }}>Prescrit le {o.datePrescription}</div>}
                      </div>
                      <span style={{ background:o.renouvellable?'var(--green-light)':'var(--red-light)',
                        color:o.renouvellable?'var(--green)':'var(--red)',
                        padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600 }}>
                        {o.renouvellable?'Renouvelable':'Non renouvelable'}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* SUIVI SANTÉ */}
          {!loading && tab==='suivi' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                <span style={{ fontSize:13, color:'var(--text-muted)' }}>{suivi.length} mesure(s)</span>
                <button onClick={() => setShowSuiviForm(!showSuiviForm)} style={{
                  padding:'7px 14px', borderRadius:8, border:'none',
                  background:'var(--accent)', color:'white', fontSize:12, cursor:'pointer' }}>
                  + Ajouter mesure
                </button>
              </div>
              {showSuiviForm && (
                <div style={{ ...card, border:'1px solid rgba(26,115,200,0.4)', marginBottom:16 }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:12 }}>
                    {[
                      { key:'date',     label:'Date *',        type:'date' },
                      { key:'poids',    label:'Poids (kg)',     placeholder:'70' },
                      { key:'tension',  label:'Tension (mmHg)', placeholder:'120' },
                      { key:'glycemie', label:'Glycémie (g/L)', placeholder:'5.0' },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={{ fontSize:11, color:'var(--text-muted)', display:'block', marginBottom:4 }}>{f.label}</label>
                        <input type={f.type||'number'} value={suiviForm[f.key]} placeholder={f.placeholder||''}
                          onChange={e=>setSuiviForm({...suiviForm,[f.key]:e.target.value})} style={inputStyle}/>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginBottom:12 }}>
                    <label style={{ fontSize:11, color:'var(--text-muted)', display:'block', marginBottom:4 }}>Notes</label>
                    <textarea value={suiviForm.notes} onChange={e=>setSuiviForm({...suiviForm,notes:e.target.value})}
                      placeholder="Observations..." rows={2}
                      style={{ ...inputStyle, resize:'vertical' }}/>
                  </div>
                  <div style={{ display:'flex', gap:8 }}>
                    <button onClick={() => setShowSuiviForm(false)} style={{ padding:'7px 14px', borderRadius:8,
                      border:'1px solid var(--border)', background:'none', color:'var(--text-muted)', fontSize:12, cursor:'pointer' }}>
                      Annuler
                    </button>
                    <button onClick={createSuivi} disabled={saving||!suiviForm.date} style={{
                      padding:'7px 14px', borderRadius:8, border:'none',
                      background:'var(--accent)', color:'white', fontSize:12, cursor:'pointer' }}>
                      {saving ? '...' : '✓ Enregistrer'}
                    </button>
                  </div>
                </div>
              )}
              {suivi.length===0
                ? <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}><div style={{ fontSize:36, marginBottom:8 }}>📊</div>Aucune mesure</div>
                : suivi.map(s => (
                  <div key={s.id} style={card}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div style={{ fontWeight:600, color:'var(--accent)', fontSize:13 }}>{s.date}</div>
                      <div style={{ display:'flex', gap:12 }}>
                        {s.poids    && <span style={{ fontSize:12, color:'var(--text-muted)' }}>⚖️ {s.poids} kg</span>}
                        {s.tension  && <span style={{ fontSize:12, color:'var(--text-muted)' }}>❤️ {s.tension} mmHg</span>}
                        {s.glycemie && <span style={{ fontSize:12, color:'var(--text-muted)' }}>🩸 {s.glycemie} g/L</span>}
                      </div>
                    </div>
                    {s.notes && <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:8 }}>📝 {s.notes}</div>}
                  </div>
                ))}
            </div>
          )}

          {/* DOCUMENTS */}
          {!loading && tab==='documents' && (
            <div>
              {documents.length===0
                ? <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}><div style={{ fontSize:36, marginBottom:8 }}>📁</div>Aucun document</div>
                : documents.map(d => (
                  <div key={d.id} style={{ ...card, display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, borderRadius:10, background:'var(--accent-light)',
                      display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>📄</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:500, color:'var(--text)', fontSize:13 }}>{d.nom}</div>
                      <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2 }}>
                        {d.type} · {d.dateUpload} {d.taille ? '· '+Math.round(d.taille/1024)+' KB' : ''}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {!loading && tab==='notifications' && (
            <div>
              {notifications.length===0
                ? <div style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}><div style={{ fontSize:36, marginBottom:8 }}>🔔</div>Aucune notification</div>
                : notifications.map(n => (
                  <div key={n.id} style={{ ...card,
                    background: n.lu?'var(--surface2)':'var(--accent-light)',
                    border: n.lu?'1px solid var(--border)':'1px solid rgba(26,115,200,0.3)' }}>
                    <div style={{ fontSize:13, color:'var(--text)', fontWeight:n.lu?400:500 }}>{n.message}</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:4 }}>
                      {n.dateCreation ? new Date(n.dateCreation).toLocaleString('fr-FR') : ''}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ══════════════════════════════════════════════
//  PAGE PRINCIPALE
// ══════════════════════════════════════════════
export default function DoctorPatientsPage() {
  const { user } = useAuth();
  const [myPatients,      setMyPatients]      = useState([]);
  const [allPatients,     setAllPatients]     = useState([]);
  const [doctorInfo,      setDoctorInfo]      = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState(null);
  const [notFound,        setNotFound]        = useState(false);
  const [search,          setSearch]          = useState('');
  const [filterS,         setFilterS]         = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [dossierPatient,  setDossierPatient]  = useState(null);
  const [form,            setForm]            = useState(emptyForm);
  const [saving,          setSaving]          = useState(false);
  const [assignSearch,    setAssignSearch]    = useState('');
  const [assigningId,     setAssigningId]     = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, dRes] = await Promise.all([patientService.getAll(), doctorService.getAll()]);
      const allP = Array.isArray(pRes.data) ? pRes.data : [];
      setAllPatients(allP);
      const me = dRes.data.find(d => d.email?.toLowerCase()===user?.email?.toLowerCase())
              || dRes.data.find(d => `${d.firstName} ${d.lastName}`.toLowerCase()===user?.name?.toLowerCase());
      if (!me) { setNotFound(true); return; }
      setDoctorInfo(me);
      setMyPatients(allP.filter(p => p.doctorId===me.id));
    } catch(e) { setError(e.response?.data?.message||e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [user]);

  const handleCreate = async () => {
    if (!form.firstName||!form.lastName||!form.cin) { alert('Prénom, Nom et CIN obligatoires'); return; }
    setSaving(true);
    try {
      const payload = { ...form, doctorId:doctorInfo.id, birthDate:form.birthDate||null,
        bloodType:form.bloodType||null,
        allergies:  form.allergies  ? form.allergies.split(',').map(s=>s.trim()).filter(Boolean)  : [],
        antecedents:form.antecedents? form.antecedents.split(',').map(s=>s.trim()).filter(Boolean): [],
      };
      const res = await patientService.create(payload);
      setMyPatients(prev=>[...prev,res.data]);
      setAllPatients(prev=>[...prev,res.data]);
      setShowCreateModal(false); setForm(emptyForm);
    } catch(e) { alert('Erreur: '+(e.response?.data?.message||e.message)); }
    finally { setSaving(false); }
  };

  const handleAssign = async (patientId) => {
    setAssigningId(patientId);
    try {
      const p = allPatients.find(p=>p.id===patientId);
      await patientService.update(patientId, {...p, doctorId:doctorInfo.id});
      await load(); setShowAssignModal(false);
    } catch(e) { alert('Erreur: '+e.message); }
    finally { setAssigningId(null); }
  };

  const filtered = myPatients.filter(p => {
    const str = `${p.firstName} ${p.lastName} ${p.cin} ${p.email||''}`.toLowerCase();
    return str.includes(search.toLowerCase()) && (filterS==='ALL'||p.status===filterS);
  });

  const unassignedPatients = allPatients.filter(p =>
    !p.doctorId &&
    `${p.firstName} ${p.lastName} ${p.cin}`.toLowerCase().includes(assignSearch.toLowerCase())
  );

  const initials = p => `${p.firstName?.[0]||''}${p.lastName?.[0]||''}`.toUpperCase();
  const statusCounts = {
    ALL:myPatients.length, ACTIVE:myPatients.filter(p=>p.status==='ACTIVE').length,
    INACTIVE:myPatients.filter(p=>p.status==='INACTIVE').length,
    ARCHIVED:myPatients.filter(p=>p.status==='ARCHIVED').length,
  };

  if (loading) return <div className="page-loading">Chargement de vos patients…</div>;
  if (error)   return <div className="page-error">⚠️ {error}</div>;
  if (notFound) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'60vh',flexDirection:'column',gap:16,textAlign:'center',padding:32 }}>
      <div style={{ fontSize:56 }}>🩺</div>
      <h2 style={{ color:'var(--text)',fontSize:20,fontWeight:600 }}>Profil médecin introuvable</h2>
      <p style={{ color:'var(--text-muted)',fontSize:14,maxWidth:400 }}>Contactez un administrateur pour créer votre profil.</p>
      <div style={{ background:'var(--accent-light)',border:'1px solid rgba(26,115,200,0.3)',borderRadius:12,padding:'12px 20px',fontSize:13,color:'var(--accent)' }}>
        <strong>Email connecté :</strong> {user?.email}
      </div>
    </div>
  );

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Mes Patients</h1>
          <p>{myPatients.length} patient(s) assigné(s) à Dr. {doctorInfo?.firstName} {doctorInfo?.lastName}</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            + Nouveau patient
          </button>
        </div>
      </div>

      <div className="table-toolbar">
        <div className="search-wrap">
          <span className="search-wrap-icon">🔍</span>
          <input className="search-input" placeholder="Rechercher…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        {['ALL','ACTIVE','INACTIVE','ARCHIVED'].map(s => (
          <button key={s} className={`filter-btn${filterS===s?' active':''}`} onClick={()=>setFilterS(s)}>
            {s==='ALL'?'Tous':STATUS_LABEL[s]}
            <span style={{ marginLeft:5,fontSize:11,opacity:.65 }}>({statusCounts[s]})</span>
          </button>
        ))}
        <button className="filter-btn" onClick={load}>↺</button>
        <span className="count-badge">{filtered.length} résultat(s)</span>
      </div>

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Patient</th><th>CIN</th><th>Contact</th><th>Âge</th><th>Groupe sanguin</th><th>Allergies</th><th>Statut</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.length===0 ? (
              <tr><td colSpan={9} style={{ textAlign:'center',padding:'50px',color:'var(--text-muted)' }}>
                <div style={{ fontSize:36,marginBottom:10 }}>🧑‍🤝‍🧑</div>
                {myPatients.length===0 ? 'Aucun patient ne vous est encore assigné.' : 'Aucun patient trouvé.'}
              </td></tr>
            ) : filtered.map((p,i) => {
              const age = calcAge(p.birthDate);
              return (
                <tr key={p.id} style={{ animationDelay:`${i*35}ms` }}>
                  <td><span className="id-badge">#{p.id}</span></td>
                  <td>
                    <div className="name-cell">
                      <div className="cell-avatar">{initials(p)}</div>
                      <div>
                        <div className="cell-name">{p.firstName} {p.lastName}</div>
                        <div className="cell-sub">{p.email||'—'}</div>
                      </div>
                    </div>
                  </td>
                  <td><code className="code-val">{p.cin}</code></td>
                  <td><div className="cell-sub">{p.phone||'—'}</div></td>
                  <td style={{ fontSize:13 }}>{age?`${age} ans`:'—'}</td>
                  <td>
                    {p.bloodType
                      ? <span style={{ background:'rgba(239,68,68,0.1)',color:'#ef4444',padding:'2px 10px',borderRadius:20,fontSize:12,fontWeight:600 }}>
                          🩸 {BLOOD_TYPE_LABEL[p.bloodType]||p.bloodType}
                        </span>
                      : <span style={{ color:'var(--text-muted)',fontSize:13 }}>—</span>}
                  </td>
                  <td>
                    {Array.isArray(p.allergies)&&p.allergies.length>0
                      ? <div style={{ display:'flex',gap:4,flexWrap:'wrap' }}>
                          {p.allergies.map((a,j)=><span key={j} style={{ background:'rgba(245,158,11,0.15)',color:'#d97706',padding:'2px 8px',borderRadius:20,fontSize:11 }}>{a}</span>)}
                        </div>
                      : <span style={{ color:'var(--text-muted)',fontSize:13 }}>—</span>}
                  </td>
                  <td><span className={`badge badge-${p.status?.toLowerCase()}`}>{STATUS_LABEL[p.status]||p.status}</span></td>
                  <td>
                    <button onClick={() => setDossierPatient(p)} style={{
                      padding:'5px 12px',borderRadius:8,border:'1px solid rgba(26,115,200,0.4)',
                      background:'var(--accent-light)',color:'var(--accent)',fontSize:12,cursor:'pointer',fontFamily:'var(--font)',fontWeight:500 }}>
                      📋 Dossier
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL CRÉER PATIENT */}
      {showCreateModal && createPortal(
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()} style={{ maxHeight:'90vh',overflowY:'auto' }}>
            <div className="modal-header">
              <h2>+ Nouveau patient</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <div className="modal-form">
              <div style={{ background:'var(--green-light)',border:'1px solid rgba(16,185,129,0.3)',borderRadius:10,padding:'10px 14px',marginBottom:16,fontSize:12,color:'var(--green)' }}>
                ✅ Sera automatiquement assigné à Dr. {doctorInfo?.firstName} {doctorInfo?.lastName}
              </div>
              <div className="form-row">
                <div className="form-group"><label>Prénom *</label><input required value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})} placeholder="Mohamed"/></div>
                <div className="form-group"><label>Nom *</label><input required value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})} placeholder="Karray"/></div>
              </div>
              <div className="form-group"><label>CIN *</label><input required value={form.cin} onChange={e=>setForm({...form,cin:e.target.value})} placeholder="12345678"/></div>
              <div className="form-row">
                <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="patient@email.tn"/></div>
                <div className="form-group"><label>Téléphone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+216 xx xxx xxx"/></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Date de naissance</label><input type="date" value={form.birthDate} onChange={e=>setForm({...form,birthDate:e.target.value})}/></div>
                <div className="form-group">
                  <label>🩸 Groupe sanguin</label>
                  <select value={form.bloodType} onChange={e=>setForm({...form,bloodType:e.target.value})}>
                    <option value="">— Non renseigné —</option>
                    {BLOOD_TYPES.map(([val,label])=><option key={val} value={val}>{label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Adresse</label><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Tunis"/></div>
              <div className="form-group">
                <label>⚠️ Allergies <span style={{fontSize:11,color:'var(--text-muted)',fontWeight:400}}>(séparées par virgules)</span></label>
                <input value={form.allergies} onChange={e=>setForm({...form,allergies:e.target.value})} placeholder="Pénicilline, Aspirine"/>
              </div>
              <div className="form-group">
                <label>🧬 Antécédents <span style={{fontSize:11,color:'var(--text-muted)',fontWeight:400}}>(séparés par virgules)</span></label>
                <input value={form.antecedents} onChange={e=>setForm({...form,antecedents:e.target.value})} placeholder="Diabète, Hypertension"/>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowCreateModal(false)}>Annuler</button>
              <button className="btn-primary" disabled={saving} onClick={handleCreate}>
                {saving ? '⏳ Enregistrement…' : '+ Créer'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL ASSIGNER PATIENT EXISTANT */}
      {showAssignModal && createPortal(
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()} style={{ maxHeight:'80vh',overflowY:'auto' }}>
            <div className="modal-header">
              <h2>🔗 Assigner un patient existant</h2>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}>×</button>
            </div>
            <div className="modal-form">
              <div style={{ background:'var(--accent-light)',border:'1px solid rgba(26,115,200,0.3)',borderRadius:10,padding:'10px 14px',marginBottom:16,fontSize:12,color:'var(--accent)' }}>
                ℹ️ Seuls les patients <strong>sans médecin assigné</strong> sont affichés.
              </div>
              <div className="search-wrap" style={{ marginBottom:14 }}>
                <span className="search-wrap-icon">🔍</span>
                <input className="search-input" placeholder="Rechercher un patient…" value={assignSearch} onChange={e=>setAssignSearch(e.target.value)}/>
              </div>
              {unassignedPatients.length===0
                ? <div style={{ textAlign:'center',padding:32,color:'var(--text-muted)' }}><div style={{ fontSize:32,marginBottom:8 }}>🔍</div>Aucun patient sans médecin</div>
                : unassignedPatients.map(p => (
                  <div key={p.id} style={{ display:'flex',alignItems:'center',gap:12,padding:'10px 14px',borderRadius:12,border:'1px solid var(--border)',background:'var(--surface2)',marginBottom:8 }}>
                    <div style={{ width:38,height:38,borderRadius:'50%',background:'var(--accent-light)',color:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700,flexShrink:0 }}>
                      {initials(p)}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:500,color:'var(--text)',fontSize:13 }}>{p.firstName} {p.lastName}</div>
                      <div style={{ fontSize:11,color:'var(--text-muted)' }}>CIN: {p.cin}</div>
                    </div>
                    <button disabled={assigningId===p.id} onClick={() => handleAssign(p.id)} style={{
                      padding:'6px 14px',borderRadius:8,border:'none',
                      background:'var(--accent)',color:'white',fontSize:12,cursor:'pointer' }}>
                      {assigningId===p.id ? '…' : '+ Assigner'}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL DOSSIER MÉDICAL */}
      {dossierPatient && (
        <DossierModal patient={dossierPatient} doctorInfo={doctorInfo} onClose={() => setDossierPatient(null)}/>
      )}
    </div>
  );
}