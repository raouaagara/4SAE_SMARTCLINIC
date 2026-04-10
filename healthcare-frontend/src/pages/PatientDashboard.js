// src/pages/PatientDashboard.js
import React, { useState, useEffect, useRef } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

/* ─────────────────────────── FAKE DATA (fallback si API indisponible) ─────────────────────────── */

const FAKE_PATIENT = {
  id: 0,
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  birthDate: '',
  bloodType: '',
  cin: '',
  status: 'ACTIVE',
  allergies: [],
  antecedents: [],
};

const FAKE_CONSULTATIONS = [
  { id:1, date:'2026-03-15', motif:'Consultation générale',  medecin:'Dr. Nadia JENHANI', statut:'Terminée' },
  { id:2, date:'2026-02-10', motif:'Suivi psychiatrique',    medecin:'Dr. Nadia JENHANI', statut:'Terminée' },
  { id:3, date:'2026-01-22', motif:'Bilan annuel',           medecin:'Dr. Nadia JENHANI', statut:'Terminée' },
];

const FAKE_RENDEZVOUS = [
  { id:1, date:'2026-04-05', heure:'09:30', motif:'Suivi mensuel',      medecin:'Dr. Nadia JENHANI', lieu:'Cabinet principal' },
  { id:2, date:'2026-04-20', heure:'14:00', motif:'Contrôle résultats', medecin:'Dr. Nadia JENHANI', lieu:'Clinique Nord' },
];

const FAKE_TRAITEMENTS_INIT = [
  { id:1, medicament:'Sertraline 50mg',   posologie:'1 cp/jour matin', debut:'2026-03-15', fin:'2026-06-15', statut:'En cours', rappel:true,  heureRappel:'08:00' },
  { id:2, medicament:'Alprazolam 0.25mg', posologie:'1/2 cp le soir',  debut:'2026-02-10', fin:'2026-03-10', statut:'Terminé',  rappel:false, heureRappel:'' },
  { id:3, medicament:'Magnésium B6',      posologie:'2 cp/jour',       debut:'2026-01-01', fin:'2026-07-01', statut:'En cours', rappel:true,  heureRappel:'12:00' },
];

const FAKE_VACCINS = [
  { nom:'COVID-19 (Pfizer)',  date:'2023-09-01', rappel:'2024-09-01' },
  { nom:'Grippe saisonnière', date:'2025-10-15', rappel:'2026-10-15' },
  { nom:'Tétanos',            date:'2020-05-10', rappel:'2030-05-10' },
];

const FAKE_SUIVI = [
  {mois:'Oct',poids:72,tension:130,glycemie:5.2},
  {mois:'Nov',poids:71,tension:128,glycemie:5.1},
  {mois:'Déc',poids:71,tension:125,glycemie:5.0},
  {mois:'Jan',poids:70,tension:122,glycemie:4.9},
  {mois:'Fév',poids:70,tension:120,glycemie:4.8},
  {mois:'Mar',poids:69,tension:118,glycemie:4.7},
];

const FAKE_PROS = [
  { id:1,  type:'medecin',     nom:'Dr. Karim MANSOUR',     specialite:'Cardiologue',        ville:'Tunis', distance:'0.8 km', telephone:'71 234 567', adresse:'12 Rue de Carthage',  note:4.8, avis:124, disponible:true,  photo:'KM' },
  { id:2,  type:'medecin',     nom:'Dr. Sonia BELHADJ',     specialite:'Généraliste',        ville:'Tunis', distance:'1.2 km', telephone:'71 345 678', adresse:'5 Avenue Bourguiba',  note:4.6, avis:89,  disponible:true,  photo:'SB' },
  { id:3,  type:'medecin',     nom:'Dr. Nadia JENHANI',     specialite:'Psychiatre',         ville:'Tunis', distance:'1.5 km', telephone:'71 456 789', adresse:'8 Rue Ibn Khaldoun',  note:4.9, avis:203, disponible:false, photo:'NJ' },
  { id:9,  type:'pharmacie',   nom:'Pharmacie Centrale',    specialite:'Pharmacie',          ville:'Tunis', distance:'0.3 km', telephone:'71 111 222', adresse:'1 Avenue Bourguiba',  note:4.7, avis:312, disponible:true,  photo:'PC' },
  { id:13, type:'clinique',    nom:'Clinique Les Oliviers', specialite:'Clinique privée',    ville:'Tunis', distance:'1.1 km', telephone:'71 555 666', adresse:'10 Rue des Oliviers', note:4.8, avis:445, disponible:true,  photo:'CO' },
  { id:16, type:'laboratoire', nom:'Labo Analyses Tunis',   specialite:'Analyses médicales', ville:'Tunis', distance:'0.7 km', telephone:'71 888 999', adresse:'6 Rue de Hollande',   note:4.7, avis:223, disponible:true,  photo:'LA' },
];

/* ─────────────────────────── CONSTANTES ─────────────────────────── */

const TYPES  = [{key:'tous',label:'Tous',icon:'◈'},{key:'medecin',label:'Médecins',icon:'🩺'},{key:'pharmacie',label:'Pharmacies',icon:'💊'},{key:'clinique',label:'Cliniques',icon:'🏥'},{key:'laboratoire',label:'Labos',icon:'🔬'}];
const VILLES = ['Toutes','Tunis','Ariana','La Marsa'];

const SANTE_CFG = {
  poids:    { label:'Poids',    color:'#06b6d4', unit:'kg',   normal:'65-75 kg',   icon:'⚖️' },
  tension:  { label:'Tension',  color:'#f43f5e', unit:'mmHg', normal:'< 130 mmHg', icon:'❤️' },
  glycemie: { label:'Glycémie', color:'#10b981', unit:'g/L',  normal:'4.5-5.5',    icon:'🩸' },
};

const TYPE_COLORS = {
  medecin:     { bg:'rgba(6,182,212,0.1)',  border:'rgba(6,182,212,0.3)',  text:'#06b6d4' },
  pharmacie:   { bg:'rgba(16,185,129,0.1)', border:'rgba(16,185,129,0.3)', text:'#10b981' },
  clinique:    { bg:'rgba(168,85,247,0.1)', border:'rgba(168,85,247,0.3)', text:'#a855f7' },
  laboratoire: { bg:'rgba(251,146,60,0.1)', border:'rgba(251,146,60,0.3)', text:'#fb923c' },
};

const BLOOD_TYPE_OPTIONS = [
  { value:'',            label:'— Non renseigné' },
  { value:'A_POSITIVE',  label:'A+'  }, { value:'A_NEGATIVE',  label:'A-'  },
  { value:'B_POSITIVE',  label:'B+'  }, { value:'B_NEGATIVE',  label:'B-'  },
  { value:'AB_POSITIVE', label:'AB+' }, { value:'AB_NEGATIVE', label:'AB-' },
  { value:'O_POSITIVE',  label:'O+'  }, { value:'O_NEGATIVE',  label:'O-'  },
];

const BLOOD_TYPE_LABEL = {
  A_POSITIVE:'A+', A_NEGATIVE:'A-', B_POSITIVE:'B+', B_NEGATIVE:'B-',
  AB_POSITIVE:'AB+', AB_NEGATIVE:'AB-', O_POSITIVE:'O+', O_NEGATIVE:'O-',
};

const TABS = ['Aperçu','Consultations','Rendez-vous','Ordonnances','Suivi santé','Antécédents','Traitements','Documents','Notifications','Aux alentours','Mon profil'];
const TAB_ICONS = ['◈','📋','📅','💊','📊','🧬','💉','📁','🔔','🗺️','👤'];
const MONTHS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];

/* ─────────────────────────── HELPERS ─────────────────────────── */

const getBloodLabel = (val) => (!val ? '—' : BLOOD_TYPE_LABEL[val] || val);

function calcAge(birthDate) {
  if (!birthDate) return null;
  const today = new Date(), birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function formatDate(d) {
  if (!d) return '—';
  const p = d.split('-');
  return p.length !== 3 ? d : `${p[2]}/${p[1]}/${p[0]}`;
}

/* ─────────────────────────── HELPER : construit un editForm depuis un objet patient ─── */
function buildEditForm(p) {
  return {
    firstName:   p?.firstName   || '',
    lastName:    p?.lastName    || '',
    email:       p?.email       || '',
    phone:       p?.phone       || '',
    address:     p?.address     || '',
    birthDate:   p?.birthDate   || '',
    bloodType:   p?.bloodType   || '',
    allergies:   Array.isArray(p?.allergies)   ? [...p.allergies]   : [],
    antecedents: Array.isArray(p?.antecedents) ? [...p.antecedents] : [],
  };
}

/* ─────────────────────────── TAG LIST ─────────────────────────── */

function TagList({ items, color, bg, border, editMode, onRemove, onAdd, placeholder }) {
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const handleAdd = () => {
    const v = input.trim();
    if (v) { onAdd(v); setInput(''); inputRef.current?.focus(); }
  };
  return (
    <div style={{ flex:1, maxWidth:400 }}>
      <div style={{ display:'flex', gap:6, flexWrap:'wrap', minHeight:28 }}>
        {items.map((a, i) => (
          <span key={i} style={{ background:bg, color, border:`1px solid ${border}`, padding:'3px 12px', borderRadius:20, fontSize:12, fontWeight:500, display:'inline-flex', alignItems:'center', gap:5 }}>
            {a}
            {editMode && <button onClick={() => onRemove(i)} style={{ background:'none', border:'none', cursor:'pointer', color:'inherit', opacity:.7, fontSize:13, padding:'0 1px', lineHeight:1 }}>×</button>}
          </span>
        ))}
        {!items.length && !editMode && <span style={{ color:'rgba(148,163,184,0.5)', fontSize:13 }}>Aucun renseigné</span>}
      </div>
      {editMode && (
        <div style={{ display:'flex', gap:6, marginTop:8 }}>
          <input ref={inputRef} className="hc-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} placeholder={placeholder} style={{ maxWidth:220, padding:'7px 10px', fontSize:12 }}/>
          <button onClick={handleAdd} className="hc-btn-sm">+ Ajouter</button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── COMPOSANT PRINCIPAL ─────────────────────────── */

export default function PatientDashboard() {

  const [patientData,   setPatientData]   = useState({ patient: FAKE_PATIENT, assignedDoctor: null });
  const [loading,       setLoading]       = useState(false);
  const [activeTab,     setActiveTab]     = useState(0);
  const [editMode,      setEditMode]      = useState(false);
  const [editForm,      setEditForm]      = useState(buildEditForm(FAKE_PATIENT));
  const [saving,        setSaving]        = useState(false);
  const [saveSuccess,   setSaveSuccess]   = useState(false);
  const [visible,       setVisible]       = useState(false);
  const [santeMetric,   setSanteMetric]   = useState('poids');
  const [traitements,   setTraitements]   = useState(FAKE_TRAITEMENTS_INIT);
  const [toast,         setToast]         = useState(null);
  const [searchNom,     setSearchNom]     = useState('');
  const [filterType,    setFilterType]    = useState('tous');
  const [filterVille,   setFilterVille]   = useState('Toutes');
  const [filterDispo,   setFilterDispo]   = useState(false);
  const [sortBy,        setSortBy]        = useState('distance');
  const [selectedPro,   setSelectedPro]   = useState(null);
  const [ordonnances,   setOrdonnances]   = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [documents,     setDocuments]     = useState([]);
  const [suiviData,     setSuiviData]     = useState(FAKE_SUIVI);

  /* ══════════ FIX 1 : sync editForm quand patientData change ══════════
     Sans ce useEffect, editForm restait avec les valeurs initiales vides
     même après que l'API ait mis à jour patientData.                    */
  useEffect(() => {
    if (!editMode) {
      setEditForm(buildEditForm(patientData?.patient));
    }
  }, [patientData, editMode]);

  /* ══════════ CHARGEMENT — Keycloak + API ══════════ */
  useEffect(() => {
    setTimeout(() => setVisible(true), 50);

    Promise.all([
      import('../services/api'),
      import('../keycloak'),
    ]).then(([{ patientService, dossierService }, { default: keycloak }]) => {

      if (!keycloak.authenticated || !patientService) return;

      const emailConnecte = keycloak.tokenParsed?.email;
      const subConnecte   = keycloak.tokenParsed?.sub;

      /* ══════════ FIX 2 : pré-remplir depuis le token Keycloak dès le départ ══════════
         Keycloak expose firstName, lastName, email dans le token parsé.
         On les injecte immédiatement sans attendre l'API, pour que l'UI
         affiche quelque chose même si getAll() échoue ou est lent.           */
      if (keycloak.tokenParsed) {
        const tokenPatient = {
          ...FAKE_PATIENT,
          firstName: keycloak.tokenParsed.given_name  || keycloak.tokenParsed.firstName || '',
          lastName:  keycloak.tokenParsed.family_name || keycloak.tokenParsed.lastName  || '',
          email:     keycloak.tokenParsed.email       || '',
        };
        setPatientData(prev => ({
          ...prev,
          patient: { ...prev.patient, ...tokenPatient },
        }));
        // editForm sera mis à jour par le useEffect ci-dessus
      }

      if (!emailConnecte && !subConnecte) return;

      patientService.getAll().then(res => {
        const patients = res.data || [];

        const me = patients.find(p =>
          (emailConnecte && p.email?.toLowerCase() === emailConnecte.toLowerCase()) ||
          (subConnecte   && (p.keycloakId === subConnecte || p.sub === subConnecte))
        );

        if (!me) {
          console.warn('[PatientDashboard] Aucun patient trouvé pour', emailConnecte || subConnecte);
          return;
        }

        patientService.getWithDoctor(me.id).then(r => {
          if (!r.data?.patient) return;

          setPatientData(r.data);
          // editForm sera mis à jour automatiquement par le useEffect

          if (dossierService) {
            Promise.allSettled([
              dossierService.getOrdonnances(me.id),
              dossierService.getNotifications(me.id),
              dossierService.getDocuments(me.id),
              dossierService.getSuivi(me.id),
            ]).then(([ord, notif, docs, suivi]) => {
              if (ord.status   === 'fulfilled' && ord.value.data?.length)   setOrdonnances(ord.value.data);
              if (notif.status === 'fulfilled' && notif.value.data?.length) setNotifications(notif.value.data);
              if (docs.status  === 'fulfilled' && docs.value.data?.length)  setDocuments(docs.value.data);
              if (suivi.status === 'fulfilled' && suivi.value.data?.length) setSuiviData(suivi.value.data);
            });
          }
        });
      }).catch(err => console.error('[PatientDashboard] getAll error:', err));

    }).catch(err => console.error('[PatientDashboard] Import error:', err));
  }, []);

  /* ══════════ HANDLERS ══════════ */

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      try {
        const { patientService } = await import('../services/api');
        await patientService.update(patientData.patient.id, { ...patientData.patient, ...editForm });
      } catch(e) {
        console.warn('[PatientDashboard] Sauvegarde API échouée, mise à jour locale uniquement');
      }
      setPatientData(prev => ({ ...prev, patient: { ...prev.patient, ...editForm } }));
      setEditMode(false);
      setSaveSuccess(true);
      showToast('✓ Profil mis à jour avec succès');
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch(e) {
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditForm(buildEditForm(patientData?.patient));
    setEditMode(false);
  };

  const handleMarkAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
  const handleMarkRead    = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n));

  const updateField      = (k, v) => setEditForm(p => ({ ...p, [k]: v }));
  const addAllergy       = (v)    => updateField('allergies',   [...(editForm.allergies   || []), v]);
  const removeAllergy    = (i)    => updateField('allergies',   editForm.allergies.filter((_,j) => j !== i));
  const addAntecedent    = (v)    => updateField('antecedents', [...(editForm.antecedents || []), v]);
  const removeAntecedent = (i)    => updateField('antecedents', editForm.antecedents.filter((_,j) => j !== i));

  const unreadCount = notifications.filter(n => !n.lu).length;

  const proFiltres = FAKE_PROS
    .filter(p => filterType === 'tous' || p.type === filterType)
    .filter(p => !searchNom || p.nom.toLowerCase().includes(searchNom.toLowerCase()))
    .filter(p => filterVille === 'Toutes' || p.ville === filterVille)
    .filter(p => !filterDispo || p.disponible)
    .sort((a, b) => sortBy === 'distance' ? parseFloat(a.distance) - parseFloat(b.distance) : b.note - a.note);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'80vh', flexDirection:'column', gap:16 }}>
      <div style={{ position:'relative', width:52, height:52 }}>
        <div style={{ position:'absolute', inset:0, borderRadius:'50%', border:'2px solid rgba(6,182,212,0.15)' }}/>
        <div style={{ position:'absolute', inset:0, borderRadius:'50%', border:'2px solid transparent', borderTopColor:'#06b6d4', animation:'hc-spin 0.9s linear infinite' }}/>
        <div style={{ position:'absolute', inset:10, borderRadius:'50%', border:'2px solid transparent', borderTopColor:'#10b981', animation:'hc-spin 0.6s linear infinite reverse' }}/>
      </div>
      <p style={{ color:'rgba(148,163,184,0.6)', fontSize:13 }}>Chargement…</p>
      <style>{'@keyframes hc-spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  );

  const patient = patientData?.patient || FAKE_PATIENT;
  const doctor  = patientData?.assignedDoctor || null;
  const age     = calcAge(patient?.birthDate);

  const antecedentsData = {
    groupeSanguin:      getBloodLabel(patient?.bloodType),
    allergies:          Array.isArray(patient?.allergies)   ? patient.allergies   : [],
    antecedents:        Array.isArray(patient?.antecedents) ? patient.antecedents : [],
    maladiesChroniques: Array.isArray(patient?.antecedents) && patient.antecedents.length ? patient.antecedents : ['—'],
    chirurgies: ['—'], familial: ['—'], vaccins: FAKE_VACCINS,
  };

  /* ─── CSS ─── */
  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
    .hc-root{font-family:'DM Sans',sans-serif;}
    @keyframes hc-spin{to{transform:rotate(360deg)}}
    @keyframes hc-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes hc-slide{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
    .hc-tab{cursor:pointer;padding:7px 13px;border-radius:8px;font-size:12px;font-weight:500;border:none;background:transparent;color:rgba(148,163,184,0.7);transition:all 0.2s;white-space:nowrap;font-family:'DM Sans',sans-serif;position:relative;}
    .hc-tab:hover{background:rgba(255,255,255,0.05);color:#94a3b8;}
    .hc-tab.active{background:rgba(6,182,212,0.12);color:#06b6d4;border:1px solid rgba(6,182,212,0.25);}
    .hc-tab .hc-nb{position:absolute;top:3px;right:3px;background:#f43f5e;color:white;font-size:9px;font-weight:700;padding:1px 5px;border-radius:20px;min-width:14px;text-align:center;}
    .hc-card{background:rgba(15,23,42,0.7);border:1px solid rgba(30,41,59,0.8);border-radius:18px;padding:24px;backdrop-filter:blur(12px);}
    .hc-stat{background:linear-gradient(135deg,rgba(15,23,42,0.9),rgba(15,23,42,0.6));border:1px solid rgba(30,41,59,0.8);border-radius:16px;padding:20px;transition:all 0.25s;position:relative;overflow:hidden;}
    .hc-stat::before{content:'';position:absolute;top:0;right:0;width:60px;height:60px;border-radius:0 16px 0 60px;background:var(--hc-accent-bg,rgba(6,182,212,0.05));}
    .hc-stat:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(0,0,0,0.5);}
    .hc-input{width:100%;background:rgba(15,23,42,0.8);border:1px solid rgba(30,41,59,0.8);color:#e2e8f0;padding:10px 14px;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;outline:none;transition:border-color 0.2s;}
    .hc-input:focus{border-color:rgba(6,182,212,0.5);box-shadow:0 0 0 3px rgba(6,182,212,0.08);}
    .hc-input::placeholder{color:rgba(148,163,184,0.4);}
    .hc-select{background:rgba(15,23,42,0.8);border:1px solid rgba(30,41,59,0.8);color:#e2e8f0;padding:10px 14px;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;outline:none;cursor:pointer;}
    .hc-btn-sm{padding:7px 12px;border-radius:8px;border:1px solid rgba(6,182,212,0.25);background:rgba(6,182,212,0.15);color:#06b6d4;font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all 0.2s;}
    .hc-btn-sm:hover{background:rgba(6,182,212,0.25);}
    .hc-row{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:12px;border:1px solid rgba(30,41,59,0.6);background:rgba(15,23,42,0.5);margin-bottom:8px;transition:all 0.15s;}
    .hc-row:hover{background:rgba(15,23,42,0.8);border-color:rgba(6,182,212,0.2);}
    .hc-prow{display:flex;align-items:flex-start;justify-content:space-between;padding:14px 0;border-bottom:1px solid rgba(30,41,59,0.5);gap:12px;}
    .hc-prow:last-child{border-bottom:none;}
    .hc-prow-label{display:flex;align-items:center;gap:8px;font-size:13px;color:rgba(148,163,184,0.6);min-width:180px;padding-top:2px;}
    .hc-prow-val{font-size:14px;font-weight:500;color:#e2e8f0;}
    .hc-badge{display:inline-flex;align-items:center;gap:4px;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:600;}
    .hc-badge.active{background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.25);}
    .hc-badge.inactive{background:rgba(251,146,60,0.12);color:#fb923c;border:1px solid rgba(251,146,60,0.25);}
    .hc-pcard{background:rgba(15,23,42,0.7);border:1px solid rgba(30,41,59,0.7);border-radius:14px;padding:16px 18px;transition:all 0.2s;cursor:pointer;}
    .hc-pcard:hover{transform:translateY(-2px);border-color:rgba(6,182,212,0.3);box-shadow:0 8px 24px rgba(0,0,0,0.4);}
    .hc-pcard.sel{border-color:#06b6d4;box-shadow:0 0 0 2px rgba(6,182,212,0.2);}
    .hc-notif{display:flex;gap:12px;padding:14px 16px;border-radius:12px;border:1px solid rgba(30,41,59,0.6);background:rgba(15,23,42,0.5);margin-bottom:8px;cursor:pointer;transition:all 0.15s;}
    .hc-notif.unread{background:rgba(6,182,212,0.05);border-color:rgba(6,182,212,0.2);}
    .hc-notif:hover{background:rgba(15,23,42,0.8);}
    .hc-tbtn{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;border:1px solid rgba(30,41,59,0.7);background:rgba(15,23,42,0.5);color:rgba(148,163,184,0.7);font-size:12px;font-weight:500;cursor:pointer;transition:all 0.2s;font-family:'DM Sans',sans-serif;white-space:nowrap;}
    .hc-tbtn:hover{border-color:rgba(6,182,212,0.3);color:#94a3b8;}
    .hc-tbtn.active{background:rgba(6,182,212,0.12);color:#06b6d4;border-color:rgba(6,182,212,0.35);}
    .hc-sbtn{padding:7px 12px;border-radius:8px;border:1px solid rgba(30,41,59,0.7);background:rgba(15,23,42,0.5);color:rgba(148,163,184,0.7);font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all 0.15s;}
    .hc-sbtn.active{background:rgba(6,182,212,0.12);color:#06b6d4;border-color:rgba(6,182,212,0.35);}
    .hc-avail-open{background:rgba(16,185,129,0.1);color:#10b981;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;border:1px solid rgba(16,185,129,0.25);}
    .hc-avail-closed{background:rgba(244,63,94,0.1);color:#f43f5e;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;border:1px solid rgba(244,63,94,0.25);}
    .hc-toggle{width:42px;height:23px;border-radius:12px;border:none;cursor:pointer;position:relative;transition:background 0.25s;}
    .hc-toggle-dot{position:absolute;top:3px;width:17px;height:17px;border-radius:50%;background:white;transition:left 0.25s;box-shadow:0 1px 4px rgba(0,0,0,0.3);}
    .hc-section-label{font-size:10px;font-weight:600;color:rgba(148,163,184,0.4);letter-spacing:.1em;text-transform:uppercase;margin:22px 0 8px;padding-top:20px;border-top:1px solid rgba(30,41,59,0.5);}
    .hc-toast{position:fixed;bottom:28px;right:28px;z-index:9999;padding:12px 20px;border-radius:12px;font-size:13px;font-weight:500;font-family:'DM Sans',sans-serif;animation:hc-in 0.3s ease;backdrop-filter:blur(12px);}
    .hc-toast.success{background:rgba(16,185,129,0.15);color:#10b981;border:1px solid rgba(16,185,129,0.3);}
    .hc-toast.error{background:rgba(244,63,94,0.15);color:#f43f5e;border:1px solid rgba(244,63,94,0.3);}
    .hc-mono{font-family:'Space Mono',monospace;}
    .hc-metric-btn{padding:7px 14px;border-radius:8px;border:1px solid rgba(30,41,59,0.7);background:rgba(15,23,42,0.5);color:rgba(148,163,184,0.7);font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all 0.2s;}
    .hc-metric-btn.active{border-color:var(--hc-met-color);color:var(--hc-met-color);}
    .hc-search{background:rgba(15,23,42,0.7);border:1px solid rgba(30,41,59,0.7);color:#e2e8f0;padding:11px 14px 11px 42px;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:14px;outline:none;width:100%;transition:border-color 0.2s;}
    .hc-search:focus{border-color:rgba(6,182,212,0.4);}
    .hc-search::placeholder{color:rgba(148,163,184,0.35);}
    .hc-emergency-item{background:rgba(255,255,255,0.07);border-radius:10px;padding:8px 12px;border:1px solid rgba(255,255,255,0.08);}
    .hc-vax{background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.2);border-radius:14px;padding:14px 16px;}
    .hc-dispo-label{display:flex;align-items:center;gap:7px;font-size:12px;color:rgba(148,163,184,0.6);cursor:pointer;padding:8px 12px;background:rgba(15,23,42,0.5);border:1px solid rgba(30,41,59,0.7);border-radius:10px;}
    .hc-ordonnance{border:1px solid rgba(30,41,59,0.7);border-radius:14px;padding:16px 18px;background:rgba(15,23,42,0.5);margin-bottom:10px;transition:all 0.15s;}
    .hc-ordonnance:hover{border-color:rgba(6,182,212,0.2);}
    .hc-doc-item{display:flex;align-items:center;gap:12px;padding:13px 16px;border-radius:12px;border:1px solid rgba(30,41,59,0.6);background:rgba(15,23,42,0.5);margin-bottom:8px;transition:all 0.15s;}
    .hc-doc-item:hover{border-color:rgba(6,182,212,0.2);background:rgba(15,23,42,0.8);}
    .hc-rdv-block{border:1px solid rgba(6,182,212,0.2);border-radius:14px;padding:16px 18px;background:rgba(6,182,212,0.04);margin-bottom:10px;display:flex;gap:14px;}
    .hc-progress{height:3px;border-radius:3px;background:rgba(30,41,59,0.8);overflow:hidden;margin-top:8px;}
    .hc-progress-bar{height:100%;border-radius:3px;transition:width 0.4s;}
  `;

  const gBtn = (bg, color, border = 'none') => ({
    display:'inline-flex', alignItems:'center', gap:6,
    padding:'9px 16px', borderRadius:10, border,
    fontSize:13, fontWeight:500, cursor:'pointer',
    fontFamily:'DM Sans,sans-serif', background:bg, color,
    transition:'all 0.2s',
  });

  const emptyState = (icon, msg) => (
    <div style={{ textAlign:'center', color:'rgba(148,163,184,0.3)', padding:48 }}>
      <div style={{ fontSize:36, marginBottom:10 }}>{icon}</div>
      <p style={{ fontSize:13 }}>{msg}</p>
    </div>
  );

  return (
    <div className="hc-root" style={{
      padding:28, maxWidth:1340,
      opacity:visible?1:0, transform:visible?'translateY(0)':'translateY(16px)',
      transition:'opacity 0.5s,transform 0.5s',
      background:'transparent', minHeight:'100vh',
    }}>
      <style>{CSS}</style>

      {toast && <div className={`hc-toast ${toast.type}`}>{toast.msg}</div>}

      {/* ══ HEADER ══ */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:14 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{ position:'relative' }}>
            <div style={{ width:54, height:54, borderRadius:'50%', background:'linear-gradient(135deg,#0891b2,#0d9488)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:700, flexShrink:0, boxShadow:'0 0 0 3px rgba(6,182,212,0.2),0 0 0 6px rgba(6,182,212,0.06)' }}>
              {patient?.firstName?.[0]||'?'}{patient?.lastName?.[0]||''}
            </div>
            <div style={{ position:'absolute', bottom:1, right:1, width:12, height:12, borderRadius:'50%', background:'#10b981', border:'2px solid #020b18' }}/>
          </div>
          <div>
            <h1 style={{ fontSize:20, fontWeight:600, color:'#f1f5f9', margin:0 }}>
              Bonjour, <span style={{ color:'#06b6d4' }}>{patient?.firstName||'Patient'}</span> 👋
            </h1>
            <p style={{ color:'rgba(148,163,184,0.5)', fontSize:12, margin:0, marginTop:3 }}>
              {new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'})}
            </p>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {unreadCount > 0 && (
            <button onClick={() => setActiveTab(8)} style={{ ...gBtn('rgba(244,63,94,0.1)', '#f43f5e', '1px solid rgba(244,63,94,0.25)') }}>
              🔔 <span style={{ fontFamily:'Space Mono,monospace', fontSize:12 }}>{unreadCount}</span>
            </button>
          )}
          {patient && <span className={`hc-badge ${patient.status?.toLowerCase()}`}>● {patient.status}</span>}
          {saveSuccess && <span style={{ background:'rgba(16,185,129,0.12)', color:'#10b981', padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:500, border:'1px solid rgba(16,185,129,0.25)' }}>✓ Profil mis à jour</span>}
        </div>
      </div>

      {/* ══ TABS ══ */}
      <div style={{ display:'flex', gap:3, marginBottom:22, background:'rgba(10,18,35,0.8)', padding:5, borderRadius:14, flexWrap:'wrap', border:'1px solid rgba(30,41,59,0.6)', backdropFilter:'blur(12px)' }}>
        {TABS.map((tab, i) => (
          <button key={tab} className={`hc-tab${activeTab===i?' active':''}`} onClick={() => setActiveTab(i)}>
            {TAB_ICONS[i]} {tab}
            {i===8 && unreadCount>0 && <span className="hc-nb">{unreadCount}</span>}
          </button>
        ))}
      </div>

      {/* ══════════ TAB 0 — APERÇU ══════════ */}
      {activeTab === 0 && (
        <div style={{ animation:'hc-in 0.35s ease' }}>
          {/* Carte urgence */}
          <div style={{ background:'linear-gradient(135deg,rgba(127,0,0,0.4),rgba(185,28,28,0.25))', border:'1px solid rgba(244,63,94,0.3)', borderRadius:16, padding:'18px 24px', marginBottom:20, display:'flex', alignItems:'center', gap:18, flexWrap:'wrap', backdropFilter:'blur(12px)' }}>
            <div style={{ fontSize:28 }}>🚨</div>
            <div style={{ flex:1 }}>
              <div style={{ color:'#fca5a5', fontWeight:600, fontSize:13, marginBottom:10, letterSpacing:'.04em', textTransform:'uppercase' }}>Carte d'urgence médicale</div>
              <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                {[
                  { label:'Groupe sanguin', val:getBloodLabel(patient?.bloodType)||'—', icon:'🩸' },
                  { label:'Allergies', val:antecedentsData.allergies.length?antecedentsData.allergies.join(', '):'Aucune', icon:'⚠️' },
                  { label:'Médecin', val:doctor?`Dr. ${doctor.firstName} ${doctor.lastName}`:'—', icon:'🩺' },
                  { label:'Urgence', val:doctor?.phone||'—', icon:'📞' },
                ].map((item, i) => (
                  <div key={i} className="hc-emergency-item">
                    <div style={{ fontSize:10, color:'rgba(252,165,165,0.6)', marginBottom:2 }}>{item.icon} {item.label}</div>
                    <div style={{ fontSize:12, color:'#fef2f2', fontWeight:600 }}>{item.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(165px,1fr))', gap:12, marginBottom:20 }}>
            {[
              { icon:'🪪', val:patient?.cin||'—',                     label:'Numéro CIN',     sub:'identifiant',           color:'#06b6d4', rgb:'6,182,212'  },
              { icon:'🩺', val:doctor?`Dr. ${doctor.lastName}`:'—',   label:'Mon médecin',    sub:doctor?.speciality||'—', color:'#0d9488', rgb:'13,148,136' },
              { icon:'🎂', val:age?`${age} ans`:'—',                  label:'Âge',            sub:formatDate(patient?.birthDate), color:'#f59e0b', rgb:'245,158,11' },
              { icon:'🩸', val:getBloodLabel(patient?.bloodType),      label:'Groupe sanguin', sub:'rhésus',                color:'#f43f5e', rgb:'244,63,94'  },
              { icon:'💊', val:ordonnances.length,                     label:'Ordonnances',    sub:'en dossier',            color:'#a855f7', rgb:'168,85,247' },
              { icon:'📅', val:FAKE_RENDEZVOUS.length,                 label:'Prochains RDV',  sub:'planifiés',             color:'#06b6d4', rgb:'6,182,212'  },
            ].map((s, i) => (
              <div key={i} className="hc-stat" style={{ '--hc-accent-bg':`rgba(${s.rgb},0.06)`, borderTop:`2px solid rgba(${s.rgb},0.3)` }}>
                <div style={{ fontSize:22, marginBottom:8 }}>{s.icon}</div>
                <div className="hc-mono" style={{ fontSize:18, fontWeight:700, color:s.color, marginBottom:2 }}>{s.val}</div>
                <div style={{ fontSize:12, color:'rgba(148,163,184,0.8)', marginTop:1 }}>{s.label}</div>
                <div style={{ fontSize:11, color:'rgba(100,116,139,0.7)', marginTop:2 }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* RDV + Médecin */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
            <div className="hc-card">
              <h3 style={{ fontSize:13, fontWeight:600, color:'rgba(148,163,184,0.7)', marginBottom:16, letterSpacing:'.04em', textTransform:'uppercase' }}>📅 Prochain rendez-vous</h3>
              {FAKE_RENDEZVOUS[0] ? (
                <div style={{ background:'rgba(6,182,212,0.05)', border:'1px solid rgba(6,182,212,0.2)', borderRadius:14, padding:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                    <div>
                      <div style={{ fontFamily:'Space Mono,monospace', fontSize:17, fontWeight:700, color:'#f1f5f9' }}>{FAKE_RENDEZVOUS[0].date}</div>
                      <div style={{ fontSize:13, color:'#06b6d4', fontWeight:600, marginTop:2 }}>⏰ {FAKE_RENDEZVOUS[0].heure}</div>
                    </div>
                    <span style={{ background:'rgba(6,182,212,0.15)', color:'#06b6d4', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, border:'1px solid rgba(6,182,212,0.25)' }}>Confirmé</span>
                  </div>
                  {[{icon:'📍',val:FAKE_RENDEZVOUS[0].motif},{icon:'👨‍⚕️',val:FAKE_RENDEZVOUS[0].medecin},{icon:'🏥',val:FAKE_RENDEZVOUS[0].lieu}].map((r,i)=>(
                    <div key={i} style={{ fontSize:12, color:'rgba(148,163,184,0.6)', marginBottom:4 }}>{r.icon} {r.val}</div>
                  ))}
                  <button onClick={() => showToast('📧 Rappel RDV envoyé !')} style={{ ...gBtn('rgba(6,182,212,0.12)', '#06b6d4', '1px solid rgba(6,182,212,0.25)'), marginTop:12, width:'100%', justifyContent:'center', borderRadius:10 }}>
                    📧 Envoyer un rappel
                  </button>
                </div>
              ) : emptyState('📅', 'Aucun rendez-vous')}
            </div>
            <div className="hc-card">
              <h3 style={{ fontSize:13, fontWeight:600, color:'rgba(148,163,184,0.7)', marginBottom:16, letterSpacing:'.04em', textTransform:'uppercase' }}>🩺 Mon médecin traitant</h3>
              {doctor ? (
                <>
                  <div style={{ display:'flex', gap:14, alignItems:'center', marginBottom:16 }}>
                    <div style={{ width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,#0891b2,#0d9488)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:700, flexShrink:0, boxShadow:'0 0 0 3px rgba(13,148,136,0.2)' }}>
                      {doctor.firstName[0]}{doctor.lastName[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:14, color:'#f1f5f9' }}>Dr. {doctor.firstName} {doctor.lastName}</div>
                      <div style={{ color:'#0d9488', fontSize:12, marginTop:2 }}>{doctor.speciality}</div>
                    </div>
                  </div>
                  {[{icon:'📧',val:doctor.email},{icon:'📞',val:doctor.phone||'—'},{icon:'👥',val:`${doctor.patientCount||0} patients`}].map((r,i)=>(
                    <div key={i} style={{ display:'flex', gap:8, fontSize:12, color:'rgba(148,163,184,0.5)', marginBottom:6 }}><span>{r.icon}</span>{r.val}</div>
                  ))}
                  <button onClick={() => showToast(`📧 Message envoyé à Dr. ${doctor.lastName}`)} style={{ ...gBtn('rgba(13,148,136,0.1)', '#0d9488', '1px solid rgba(13,148,136,0.25)'), width:'100%', justifyContent:'center', borderRadius:10, marginTop:12 }}>
                    📧 Envoyer un message
                  </button>
                </>
              ) : emptyState('🩺', 'Aucun médecin assigné')}
            </div>
          </div>
        </div>
      )}

      {/* ══════════ TAB 1 — CONSULTATIONS ══════════ */}
      {activeTab === 1 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>📋 Historique des consultations</h3>
            <span className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.4)', background:'rgba(30,41,59,0.5)', padding:'4px 10px', borderRadius:20 }}>{FAKE_CONSULTATIONS.length} entrées</span>
          </div>
          {FAKE_CONSULTATIONS.map(c => (
            <div key={c.id} className="hc-row">
              <div style={{ width:40, height:40, borderRadius:10, background:'rgba(6,182,212,0.1)', border:'1px solid rgba(6,182,212,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0 }}>📋</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500, color:'#e2e8f0', fontSize:13 }}>{c.motif}</div>
                <div style={{ fontSize:11, color:'rgba(148,163,184,0.5)', marginTop:2 }}>{c.medecin}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.4)', marginBottom:4 }}>{c.date}</div>
                <span style={{ background:'rgba(16,185,129,0.1)', color:'#10b981', padding:'2px 10px', borderRadius:20, fontSize:11, fontWeight:600, border:'1px solid rgba(16,185,129,0.2)' }}>{c.statut}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══════════ TAB 2 — RENDEZ-VOUS ══════════ */}
      {activeTab === 2 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', marginBottom:20 }}>📅 Mes rendez-vous</h3>
          {FAKE_RENDEZVOUS.map(r => (
            <div key={r.id} className="hc-rdv-block">
              <div style={{ background:'rgba(6,182,212,0.15)', color:'#06b6d4', borderRadius:12, padding:'10px 14px', textAlign:'center', flexShrink:0, minWidth:56, border:'1px solid rgba(6,182,212,0.25)' }}>
                <div className="hc-mono" style={{ fontSize:18, fontWeight:700 }}>{r.date.split('-')[2]}</div>
                <div style={{ fontSize:10, opacity:.8 }}>{MONTHS[parseInt(r.date.split('-')[1])-1]}</div>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, color:'#f1f5f9', fontSize:14 }}>{r.motif}</div>
                <div style={{ fontSize:12, color:'#06b6d4', marginTop:4 }}>⏰ {r.heure}</div>
                <div style={{ fontSize:12, color:'rgba(148,163,184,0.5)', marginTop:3 }}>👨‍⚕️ {r.medecin} · 🏥 {r.lieu}</div>
              </div>
              <span style={{ background:'rgba(6,182,212,0.12)', color:'#06b6d4', padding:'3px 12px', borderRadius:20, fontSize:11, fontWeight:600, border:'1px solid rgba(6,182,212,0.25)', alignSelf:'flex-start' }}>Confirmé</span>
            </div>
          ))}
        </div>
      )}

      {/* ══════════ TAB 3 — ORDONNANCES ══════════ */}
      {activeTab === 3 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>💊 Mes ordonnances</h3>
            <span className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.4)', background:'rgba(30,41,59,0.5)', padding:'4px 10px', borderRadius:20 }}>{ordonnances.length} ordonnance(s)</span>
          </div>
          {ordonnances.length === 0 && emptyState('💊', 'Aucune ordonnance.')}
          {ordonnances.map(o => (
            <div key={o.id} className="hc-ordonnance">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                  <div style={{ width:42, height:42, borderRadius:10, background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>💊</div>
                  <div>
                    <div style={{ fontWeight:600, color:'#f1f5f9', fontSize:14 }}>{o.medicament}</div>
                    <div className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.4)', marginTop:2 }}>Prescrit le {o.datePrescription||o.date}</div>
                  </div>
                </div>
                <span style={{ background:o.renouvellable?'rgba(16,185,129,0.1)':'rgba(244,63,94,0.1)', color:o.renouvellable?'#10b981':'#f43f5e', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, border:`1px solid ${o.renouvellable?'rgba(16,185,129,0.2)':'rgba(244,63,94,0.2)'}` }}>
                  {o.renouvellable ? '↻ Renouvelable' : '✕ Non renouvelable'}
                </span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {[{label:'Posologie',val:o.posologie},{label:'Durée',val:o.duree||'—'}].map((f,i)=>(
                  <div key={i} style={{ background:'rgba(15,23,42,0.5)', borderRadius:8, padding:'7px 10px', border:'1px solid rgba(30,41,59,0.5)' }}>
                    <div style={{ fontSize:10, color:'rgba(100,116,139,0.6)', marginBottom:2 }}>{f.label}</div>
                    <div style={{ fontSize:12, color:'#e2e8f0', fontWeight:500 }}>{f.val}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══════════ TAB 4 — SUIVI SANTÉ ══════════ */}
      {activeTab === 4 && (
        <div style={{ display:'flex', flexDirection:'column', gap:16, animation:'hc-in 0.35s ease' }}>
          <div className="hc-card">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>📊 Évolution des indicateurs</h3>
              <div style={{ display:'flex', gap:6 }}>
                {Object.entries(SANTE_CFG).map(([key, cfg]) => (
                  <button key={key} className={`hc-metric-btn${santeMetric===key?' active':''}`}
                    style={{ '--hc-met-color':cfg.color }}
                    onClick={() => setSanteMetric(key)}>
                    {cfg.icon} {cfg.label}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={suiviData}>
                <defs>
                  <linearGradient id="hcGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={SANTE_CFG[santeMetric].color} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={SANTE_CFG[santeMetric].color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,41,59,0.8)"/>
                <XAxis dataKey="mois" tick={{ fontSize:11, fill:'rgba(148,163,184,0.5)' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:11, fill:'rgba(148,163,184,0.5)' }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ background:'rgba(10,18,35,0.95)', border:'1px solid rgba(30,41,59,0.8)', borderRadius:10, color:'#e2e8f0', fontSize:12 }}/>
                <Area type="monotone" dataKey={santeMetric} stroke={SANTE_CFG[santeMetric].color} strokeWidth={2} fill="url(#hcGrad)" dot={{ r:4, fill:SANTE_CFG[santeMetric].color, strokeWidth:0 }}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
            {Object.entries(SANTE_CFG).map(([key, cfg]) => {
              const last = suiviData[suiviData.length-1];
              const pct = key==='poids'?72:key==='tension'?50:80;
              return (
                <div key={key} className="hc-card" style={{ borderTop:`2px solid ${cfg.color}` }}>
                  <div style={{ fontSize:15, marginBottom:4 }}>{cfg.icon}</div>
                  <div className="hc-mono" style={{ fontSize:22, fontWeight:700, color:cfg.color, marginBottom:2 }}>
                    {last?.[key]} <span style={{ fontSize:12, fontWeight:400, color:'rgba(148,163,184,0.5)' }}>{cfg.unit}</span>
                  </div>
                  <div style={{ fontSize:12, color:'rgba(148,163,184,0.6)', marginBottom:10 }}>{cfg.label}</div>
                  <div className="hc-progress"><div className="hc-progress-bar" style={{ width:`${pct}%`, background:cfg.color }}/></div>
                  <div style={{ fontSize:10, color:'rgba(100,116,139,0.5)', marginTop:6 }}>Normal : {cfg.normal}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════ TAB 5 — ANTÉCÉDENTS ══════════ */}
      {activeTab === 5 && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, animation:'hc-in 0.35s ease' }}>
          {[
            { title:'🦠 Maladies chroniques', items:antecedentsData.maladiesChroniques, color:'#f43f5e', bg:'rgba(244,63,94,0.08)',  border:'rgba(244,63,94,0.2)'  },
            { title:'⚠️ Allergies',           items:antecedentsData.allergies.length?antecedentsData.allergies:['Aucune renseignée'], color:'#f59e0b', bg:'rgba(245,158,11,0.08)', border:'rgba(245,158,11,0.2)' },
            { title:'🔪 Chirurgies',          items:antecedentsData.chirurgies,  color:'#a855f7', bg:'rgba(168,85,247,0.08)', border:'rgba(168,85,247,0.2)' },
            { title:'👨‍👩‍👧 Antécédents familiaux', items:antecedentsData.familial, color:'#0d9488', bg:'rgba(13,148,136,0.08)', border:'rgba(13,148,136,0.2)' },
          ].map((sec, i) => (
            <div key={i} className="hc-card">
              <h3 style={{ fontSize:14, fontWeight:600, color:'#f1f5f9', marginBottom:14 }}>{sec.title}</h3>
              {sec.items.map((item, j) => (
                <div key={j} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', background:sec.bg, borderRadius:10, border:`1px solid ${sec.border}`, marginBottom:6 }}>
                  <span style={{ width:6, height:6, borderRadius:'50%', background:sec.color, flexShrink:0 }}/>
                  <span style={{ fontSize:13, color:'#e2e8f0' }}>{item}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="hc-card" style={{ gridColumn:'1/-1' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
              <h3 style={{ fontSize:14, fontWeight:600, color:'#f1f5f9', margin:0 }}>💉 Carnet de vaccination</h3>
              <button onClick={() => showToast('📧 Carnet envoyé !')} style={{ ...gBtn('rgba(6,182,212,0.1)', '#06b6d4', '1px solid rgba(6,182,212,0.25)'), fontSize:12 }}>📧 Exporter</button>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
              {antecedentsData.vaccins.map((v, i) => (
                <div key={i} className="hc-vax">
                  <div style={{ fontSize:13, fontWeight:600, color:'#f1f5f9', marginBottom:8 }}>💉 {v.nom}</div>
                  <div className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.5)', marginBottom:4 }}>Administré : {v.date}</div>
                  <div className="hc-mono" style={{ fontSize:11, color:'#10b981', fontWeight:600 }}>🔔 Rappel : {v.rappel}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════ TAB 6 — TRAITEMENTS ══════════ */}
      {activeTab === 6 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>💉 Mes traitements</h3>
            <button onClick={() => showToast('📧 Récapitulatif envoyé !')} style={{ ...gBtn('rgba(6,182,212,0.1)', '#06b6d4', '1px solid rgba(6,182,212,0.25)'), fontSize:12 }}>📧 Récapitulatif</button>
          </div>
          {traitements.map(t => {
            const isActive = t.statut === 'En cours';
            return (
              <div key={t.id} style={{ border:`1px solid ${isActive?'rgba(16,185,129,0.25)':'rgba(30,41,59,0.6)'}`, borderRadius:14, padding:'16px 18px', background:isActive?'rgba(16,185,129,0.04)':'rgba(15,23,42,0.4)', marginBottom:10 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                    <div style={{ width:42, height:42, borderRadius:10, background:isActive?'rgba(16,185,129,0.12)':'rgba(30,41,59,0.5)', border:`1px solid ${isActive?'rgba(16,185,129,0.2)':'rgba(30,41,59,0.7)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>💊</div>
                    <div>
                      <div style={{ fontWeight:600, color:'#f1f5f9', fontSize:14 }}>{t.medicament}</div>
                      <div style={{ fontSize:12, color:'rgba(148,163,184,0.5)', marginTop:2 }}>{t.posologie}</div>
                      <div className="hc-mono" style={{ fontSize:11, color:'rgba(100,116,139,0.4)', marginTop:2 }}>{t.debut} → {t.fin}</div>
                    </div>
                  </div>
                  <span style={{ background:isActive?'rgba(16,185,129,0.1)':'rgba(30,41,59,0.5)', color:isActive?'#10b981':'rgba(148,163,184,0.4)', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, border:`1px solid ${isActive?'rgba(16,185,129,0.2)':'rgba(30,41,59,0.6)'}` }}>
                    {isActive ? '● En cours' : '✓ Terminé'}
                  </span>
                </div>
                {isActive && (
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:12, paddingTop:12, borderTop:'1px solid rgba(16,185,129,0.1)' }}>
                    <span style={{ fontSize:12, color:'rgba(148,163,184,0.5)' }}>
                      🔔 Rappel {t.rappel ? <span style={{ color:'#10b981' }}>⏰ {t.heureRappel}</span> : <span style={{ color:'rgba(100,116,139,0.5)' }}>désactivé</span>}
                    </span>
                    <button className="hc-toggle" style={{ background:t.rappel?'#10b981':'rgba(30,41,59,0.8)' }} onClick={() => setTraitements(prev => prev.map(x => x.id===t.id?{...x,rappel:!x.rappel}:x))}>
                      <div className="hc-toggle-dot" style={{ left:t.rappel?22:3 }}/>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════ TAB 7 — DOCUMENTS ══════════ */}
      {activeTab === 7 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>📁 Mes documents médicaux</h3>
            <span className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.4)', background:'rgba(30,41,59,0.5)', padding:'4px 10px', borderRadius:20 }}>{documents.length} fichier(s)</span>
          </div>
          {documents.length === 0 && emptyState('📁', 'Aucun document.')}
          {documents.map(doc => (
            <div key={doc.id} className="hc-doc-item">
              <div style={{ width:42, height:42, borderRadius:10, background:'rgba(6,182,212,0.08)', border:'1px solid rgba(6,182,212,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>📄</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500, color:'#e2e8f0', fontSize:13 }}>{doc.nom||doc.fileName||'Document'}</div>
                <div className="hc-mono" style={{ fontSize:11, color:'rgba(148,163,184,0.4)', marginTop:2 }}>{doc.type} · {doc.dateUpload||doc.date}</div>
              </div>
              <button onClick={() => showToast(`📧 ${doc.nom||'Document'} envoyé !`)} style={{ ...gBtn('rgba(6,182,212,0.08)', '#06b6d4', '1px solid rgba(6,182,212,0.2)'), fontSize:11, padding:'6px 12px' }}>📧</button>
            </div>
          ))}
        </div>
      )}

      {/* ══════════ TAB 8 — NOTIFICATIONS ══════════ */}
      {activeTab === 8 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>🔔 Notifications</h3>
              {unreadCount > 0 && <span style={{ background:'rgba(244,63,94,0.12)', color:'#f43f5e', fontSize:11, padding:'2px 10px', borderRadius:20, fontWeight:600, border:'1px solid rgba(244,63,94,0.2)' }}>{unreadCount} non lues</span>}
            </div>
            {unreadCount > 0 && <button onClick={handleMarkAllRead} style={{ ...gBtn('rgba(6,182,212,0.08)', '#06b6d4', '1px solid rgba(6,182,212,0.2)'), fontSize:12 }}>✓ Tout lire</button>}
          </div>
          {notifications.length === 0
            ? emptyState('🔔', 'Aucune notification.')
            : notifications.map(n => (
              <div key={n.id} className={`hc-notif${!n.lu?' unread':''}`} onClick={() => handleMarkRead(n.id)}>
                <div style={{ width:38, height:38, borderRadius:10, background:'rgba(6,182,212,0.08)', border:'1px solid rgba(6,182,212,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>{n.lu?'🔕':'🔔'}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, color:'#e2e8f0', fontWeight:n.lu?400:500 }}>{n.message||n.msg}</div>
                  <div className="hc-mono" style={{ fontSize:10, color:'rgba(148,163,184,0.35)', marginTop:4 }}>{n.dateEnvoi||n.time}</div>
                </div>
                {!n.lu && <div style={{ width:7, height:7, borderRadius:'50%', background:'#06b6d4', flexShrink:0, marginTop:5, boxShadow:'0 0 8px rgba(6,182,212,0.5)' }}/>}
              </div>
            ))
          }
        </div>
      )}

      {/* ══════════ TAB 9 — AUX ALENTOURS ══════════ */}
      {activeTab === 9 && (
        <div style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ background:'linear-gradient(135deg,rgba(2,12,27,0.9),rgba(8,23,56,0.8))', borderRadius:16, padding:'22px 26px', marginBottom:18, border:'1px solid rgba(30,41,59,0.7)' }}>
            <h2 style={{ color:'#f1f5f9', fontSize:16, fontWeight:500, marginBottom:4 }}>🗺️ Professionnels de santé aux alentours</h2>
            <p style={{ color:'rgba(148,163,184,0.4)', fontSize:12, marginBottom:16 }}>Tunis & environs · {proFiltres.length} résultat(s)</p>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:15, opacity:.5 }}>🔍</span>
              <input className="hc-search" placeholder="Rechercher par nom ou spécialité…" value={searchNom} onChange={e => { setSearchNom(e.target.value); setSelectedPro(null); }}/>
            </div>
          </div>
          <div style={{ display:'flex', gap:6, marginBottom:14, flexWrap:'wrap' }}>
            {TYPES.map(t => (
              <button key={t.key} className={`hc-tbtn${filterType===t.key?' active':''}`} onClick={() => { setFilterType(t.key); setSelectedPro(null); }}>{t.icon} {t.label}</button>
            ))}
          </div>
          <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
            <select className="hc-select" value={filterVille} onChange={e => setFilterVille(e.target.value)} style={{ padding:'8px 12px', fontSize:12 }}>
              {VILLES.map(v => <option key={v}>{v}</option>)}
            </select>
            <label className="hc-dispo-label">
              <input type="checkbox" checked={filterDispo} onChange={e => setFilterDispo(e.target.checked)} style={{ accentColor:'#06b6d4' }}/>
              Disponible uniquement
            </label>
            <div style={{ marginLeft:'auto', display:'flex', gap:5, alignItems:'center' }}>
              <span style={{ fontSize:11, color:'rgba(148,163,184,0.4)' }}>Trier :</span>
              {[{key:'distance',label:'Distance'},{key:'note',label:'Note ★'}].map(s => (
                <button key={s.key} className={`hc-sbtn${sortBy===s.key?' active':''}`} onClick={() => setSortBy(s.key)}>{s.label}</button>
              ))}
            </div>
          </div>
          <div style={{ display:'flex', gap:18 }}>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
              {proFiltres.map(pro => {
                const cl = TYPE_COLORS[pro.type]||TYPE_COLORS.medecin;
                return (
                  <div key={pro.id} className={`hc-pcard${selectedPro?.id===pro.id?' sel':''}`} onClick={() => setSelectedPro(selectedPro?.id===pro.id?null:pro)}>
                    <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                      <div style={{ width:44, height:44, borderRadius:10, background:cl.bg, border:`1px solid ${cl.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:cl.text, flexShrink:0, fontFamily:'Space Mono,monospace' }}>{pro.photo}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:5 }}>
                          <div>
                            <div style={{ fontWeight:600, fontSize:13, color:'#f1f5f9' }}>{pro.nom}</div>
                            <div style={{ fontSize:11, color:cl.text, marginTop:2 }}>{pro.specialite}</div>
                          </div>
                          <span className={pro.disponible?'hc-avail-open':'hc-avail-closed'}>● {pro.disponible?'Disponible':'Indisponible'}</span>
                        </div>
                        <div style={{ display:'flex', gap:14, marginTop:7, flexWrap:'wrap' }}>
                          <span style={{ fontSize:11, color:'rgba(148,163,184,0.4)' }}>📍 {pro.distance}</span>
                          <span style={{ fontSize:11, color:'rgba(148,163,184,0.4)' }}>📞 {pro.telephone}</span>
                          <span style={{ fontSize:11, color:'#f59e0b' }}>★ {pro.note} <span style={{ color:'rgba(148,163,184,0.3)' }}>({pro.avis})</span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {proFiltres.length === 0 && emptyState('🔍', 'Aucun résultat.')}
            </div>
            {selectedPro && (() => {
              const cl = TYPE_COLORS[selectedPro.type]||TYPE_COLORS.medecin;
              return (
                <div style={{ width:260, flexShrink:0 }}>
                  <div className="hc-card" style={{ position:'sticky', top:20, animation:'hc-slide 0.25s ease' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16 }}>
                      <h3 style={{ fontSize:12, fontWeight:600, color:'rgba(148,163,184,0.5)', margin:0, letterSpacing:'.06em', textTransform:'uppercase' }}>Fiche détail</h3>
                      <button onClick={() => setSelectedPro(null)} style={{ background:'rgba(30,41,59,0.5)', border:'none', cursor:'pointer', color:'rgba(148,163,184,0.5)', fontSize:16, width:26, height:26, borderRadius:6, display:'flex', alignItems:'center', justifyContent:'center' }}>×</button>
                    </div>
                    <div style={{ width:56, height:56, borderRadius:14, background:cl.bg, border:`1.5px solid ${cl.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:700, color:cl.text, margin:'0 auto 14px', fontFamily:'Space Mono,monospace' }}>{selectedPro.photo}</div>
                    <div style={{ textAlign:'center', marginBottom:16 }}>
                      <div style={{ fontWeight:600, fontSize:14, color:'#f1f5f9', marginBottom:6 }}>{selectedPro.nom}</div>
                      <span style={{ background:cl.bg, color:cl.text, border:`1px solid ${cl.border}`, padding:'2px 10px', borderRadius:20, fontSize:11 }}>{selectedPro.specialite}</span>
                    </div>
                    {[{icon:'📍',label:'Adresse',val:selectedPro.adresse},{icon:'📞',label:'Téléphone',val:selectedPro.telephone},{icon:'📏',label:'Distance',val:selectedPro.distance},{icon:'★',label:'Note',val:`${selectedPro.note} / 5 (${selectedPro.avis} avis)`}].map((row,i)=>(
                      <div key={i} style={{ background:'rgba(15,23,42,0.5)', borderRadius:8, padding:'8px 10px', marginBottom:6, border:'1px solid rgba(30,41,59,0.5)' }}>
                        <div style={{ fontSize:10, color:'rgba(100,116,139,0.5)', marginBottom:2 }}>{row.icon} {row.label}</div>
                        <div style={{ fontSize:12, fontWeight:500, color:'#e2e8f0' }}>{row.val}</div>
                      </div>
                    ))}
                    <a href={`tel:${selectedPro.telephone.replace(/\s/g,'')}`} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginTop:12, background:'linear-gradient(135deg,#0891b2,#0d9488)', color:'white', padding:'10px 0', borderRadius:12, fontSize:13, fontWeight:500, textDecoration:'none' }}>
                      📞 Appeler
                    </a>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ══════════ TAB 10 — MON PROFIL ══════════ */}
      {activeTab === 10 && (
        <div className="hc-card" style={{ animation:'hc-in 0.35s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
            <h3 style={{ fontSize:15, fontWeight:600, color:'#f1f5f9', margin:0 }}>👤 Mes informations personnelles</h3>
            {!editMode
              ? <button onClick={() => setEditMode(true)} style={{ ...gBtn('rgba(6,182,212,0.1)', '#06b6d4', '1px solid rgba(6,182,212,0.25)'), fontSize:13 }}>✏️ Modifier</button>
              : <div style={{ display:'flex', gap:8 }}>
                  <button onClick={handleCancelEdit} style={{ ...gBtn('rgba(30,41,59,0.5)', 'rgba(148,163,184,0.6)', '1px solid rgba(30,41,59,0.8)'), fontSize:13 }}>Annuler</button>
                  <button onClick={handleSave} disabled={saving} style={{ ...gBtn('linear-gradient(135deg,#0891b2,#0d9488)', 'white'), fontSize:13 }}>
                    {saving ? '⏳ Sauvegarde…' : '💾 Sauvegarder'}
                  </button>
                </div>
            }
          </div>

          {/* ══ FIX 3 : en mode lecture, on lit `patient[field.key]` (= patientData.patient)
               En mode édition, on lit `editForm[field.key]`.
               Les deux sont maintenant correctement synchronisés. ══ */}
          {[
            { key:'firstName', label:'Prénom',            icon:'👤', type:'text'  },
            { key:'lastName',  label:'Nom',               icon:'👤', type:'text'  },
            { key:'email',     label:'Adresse email',     icon:'📧', type:'email' },
            { key:'phone',     label:'Téléphone',         icon:'📞', type:'tel'   },
            { key:'address',   label:'Adresse',           icon:'📍', type:'text'  },
            { key:'birthDate', label:'Date de naissance', icon:'🎂', type:'date'  },
          ].map(field => (
            <div key={field.key} className="hc-prow">
              <div className="hc-prow-label"><span>{field.icon}</span>{field.label}</div>
              {editMode
                ? <input
                    className="hc-input"
                    type={field.type}
                    value={editForm[field.key] || ''}
                    onChange={e => updateField(field.key, e.target.value)}
                    style={{ maxWidth:280 }}
                  />
                : <div className="hc-prow-val">
                    {/* FIX: affiche la valeur du patient chargé, avec fallback '—' */}
                    {field.key === 'birthDate'
                      ? (patient[field.key] ? formatDate(patient[field.key]) : '—')
                      : (patient[field.key] || '—')
                    }
                    {field.key === 'birthDate' && age && (
                      <span style={{ marginLeft:8, fontSize:12, color:'rgba(148,163,184,0.4)' }}>({age} ans)</span>
                    )}
                  </div>
              }
            </div>
          ))}

          <div className="hc-prow">
            <div className="hc-prow-label"><span>📋</span>CIN</div>
            <div className="hc-mono" style={{ fontSize:14, color:'#06b6d4', fontWeight:600, letterSpacing:'.05em' }}>{patient.cin || '—'}</div>
          </div>
          <div className="hc-prow">
            <div className="hc-prow-label"><span>⚡</span>Statut</div>
            <span className={`hc-badge ${patient.status?.toLowerCase()}`}>● {patient.status}</span>
          </div>

          <div className="hc-section-label">🩺 Informations médicales</div>

          <div className="hc-prow">
            <div className="hc-prow-label"><span>🩸</span>Groupe sanguin</div>
            {editMode
              ? <select className="hc-select" value={editForm.bloodType || ''} onChange={e => updateField('bloodType', e.target.value)} style={{ maxWidth:180 }}>
                  {BLOOD_TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              : patient.bloodType
                ? <span style={{ background:'rgba(244,63,94,0.1)', color:'#f43f5e', padding:'4px 14px', borderRadius:20, fontSize:14, fontWeight:600, border:'1px solid rgba(244,63,94,0.25)', fontFamily:'Space Mono,monospace' }}>🩸 {getBloodLabel(patient.bloodType)}</span>
                : <span style={{ color:'rgba(148,163,184,0.3)', fontSize:13 }}>Non renseigné</span>
            }
          </div>

          <div className="hc-prow">
            <div className="hc-prow-label"><span>⚠️</span>Allergies</div>
            <TagList
              items={editMode ? (editForm.allergies || []) : antecedentsData.allergies}
              color="#f59e0b" bg="rgba(245,158,11,0.08)" border="rgba(245,158,11,0.25)"
              editMode={editMode} onAdd={addAllergy} onRemove={removeAllergy}
              placeholder="Ex: Pénicilline, Aspirine…"
            />
          </div>

          <div className="hc-prow">
            <div className="hc-prow-label"><span>🧬</span>Antécédents</div>
            <TagList
              items={editMode ? (editForm.antecedents || []) : antecedentsData.antecedents}
              color="#f43f5e" bg="rgba(244,63,94,0.08)" border="rgba(244,63,94,0.2)"
              editMode={editMode} onAdd={addAntecedent} onRemove={removeAntecedent}
              placeholder="Ex: Diabète, Hypertension…"
            />
          </div>

          {editMode && (
            <div style={{ display:'flex', justifyContent:'flex-end', gap:8, paddingTop:18, marginTop:8, borderTop:'1px solid rgba(30,41,59,0.5)' }}>
              <button onClick={handleCancelEdit} style={{ ...gBtn('rgba(30,41,59,0.5)', 'rgba(148,163,184,0.6)', '1px solid rgba(30,41,59,0.8)') }}>Annuler</button>
              <button onClick={handleSave} disabled={saving} style={{ ...gBtn('linear-gradient(135deg,#0891b2,#0d9488)', 'white') }}>
                {saving ? '⏳ Sauvegarde…' : '💾 Sauvegarder les modifications'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}