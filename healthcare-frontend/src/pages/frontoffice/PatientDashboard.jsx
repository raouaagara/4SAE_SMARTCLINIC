import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { patientService, doctorService, dossierService } from '../../services/api';
import {
  FaHeartbeat, FaCalendarCheck, FaUserMd, FaTint, FaAllergies,
  FaFileMedical, FaMapMarkerAlt, FaPills, FaHospital, FaPhone,
  FaEnvelope, FaIdCard, FaBirthdayCake, FaHome, FaEdit, FaSave, FaTimes,
  FaBell, FaWeight, FaThermometerHalf, FaPlus,
} from 'react-icons/fa';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts';

const BLOOD_LABEL = {
  A_POSITIVE: 'A+', A_NEGATIVE: 'A-', B_POSITIVE: 'B+', B_NEGATIVE: 'B-',
  AB_POSITIVE: 'AB+', AB_NEGATIVE: 'AB-', O_POSITIVE: 'O+', O_NEGATIVE: 'O-',
};

const BLOOD_TYPES = [
  { value: 'A_POSITIVE', label: 'A+' }, { value: 'A_NEGATIVE', label: 'A-' },
  { value: 'B_POSITIVE', label: 'B+' }, { value: 'B_NEGATIVE', label: 'B-' },
  { value: 'AB_POSITIVE', label: 'AB+' }, { value: 'AB_NEGATIVE', label: 'AB-' },
  { value: 'O_POSITIVE', label: 'O+' }, { value: 'O_NEGATIVE', label: 'O-' },
];

const NEARBY_CLINICS = [
  { name: 'Clinique El Manar',     address: 'Rue de la Liberté, Tunis',      phone: '+216 71 123 456', distance: '0.8 km', lat: 36.8065, lng: 10.1815 },
  { name: 'Polyclinique Taoufik',  address: 'Avenue Habib Bourguiba, Tunis', phone: '+216 71 234 567', distance: '1.2 km', lat: 36.8190, lng: 10.1658 },
  { name: 'Clinique Les Oliviers', address: 'Rue Ibn Khaldoun, Tunis',        phone: '+216 71 345 678', distance: '2.1 km', lat: 36.8320, lng: 10.1950 },
];

const NEARBY_PHARMACIES = [
  { name: 'Pharmacie Centrale', address: 'Avenue de la République', phone: '+216 71 456 789', open: true  },
  { name: 'Pharmacie El Amal',  address: 'Rue Alain Savary',         phone: '+216 71 567 890', open: true  },
  { name: 'Pharmacie Ibn Sina', address: 'Boulevard du 7 Novembre',  phone: '+216 71 678 901', open: false },
];

const InfoRow = ({ icon, label, value, color = 'var(--primary-blue)' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
    <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>{value || '—'}</div>
    </div>
  </div>
);

const Field = ({ label, name, value, onChange, type = 'text', options }) => (
  <div style={{ marginBottom: '14px' }}>
    <label style={{ fontSize: '0.75rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '5px' }}>{label}</label>
    {options ? (
      <select name={name} value={value || ''} onChange={onChange} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.9rem', background: 'var(--card-bg)', color: 'var(--text-dark)' }}>
        <option value="">— Sélectionner —</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    ) : (
      <input type={type} name={name} value={value || ''} onChange={onChange} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.9rem', background: 'var(--card-bg)', color: 'var(--text-dark)', boxSizing: 'border-box' }} />
    )}
  </div>
);

const PatientDashboard = () => {
  const { user, keycloak } = useAuth();
  const [patient,   setPatient]   = useState(null);
  const [doctor,    setDoctor]    = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [editing,   setEditing]   = useState(false);
  const [form,      setForm]      = useState({});
  const [toast,     setToast]     = useState(null);
  const [activeTab, setActiveTab] = useState('profil');
  const [notifs,    setNotifs]    = useState([]);
  const [suivi,     setSuivi]     = useState([]);
  const [activeSuivi, setActiveSuivi] = useState('poids');
  const [showSuiviForm, setShowSuiviForm] = useState(false);
  const [newSuivi, setNewSuivi]   = useState({ poids: '', tension: '', glycemie: '', notes: '' });

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const res  = await patientService.getAll();
        const list = Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
        console.log('[Patient] list:', list);
        console.log('[Patient] user email:', user.email, '| keycloak email:', keycloak?.tokenParsed?.email);
        const me   = list.find(p => p.email === user.email || p.email === keycloak?.tokenParsed?.email);
        console.log('[Patient] found:', me);
        if (me) {
          setPatient(me);
          setForm(me);
          if (me.doctorId) {
            const dRes = await doctorService.getById(me.doctorId);
            setDoctor(dRes.data);
          }
          // Charger notifications et suivi santé réels
          try {
            const [nRes, sRes] = await Promise.all([
              dossierService.getNotifications(me.id),
              dossierService.getSuivi(me.id),
            ]);
            setNotifs(nRes.data || []);
            setSuivi(sRes.data || []);
          } catch (e) {
            console.warn('[Dossier] erreur chargement:', e.message);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    if (!patient?.id) {
      showToast('Patient introuvable — impossible de mettre à jour ❌', false);
      return;
    }
    setSaving(true);
    try {
      console.log('[Update] patient id:', patient.id, '| data:', form);
      await patientService.update(patient.id, form);
      setPatient(form);
      setEditing(false);
      showToast('Profil mis à jour avec succès ✅');
    } catch (e) {
      console.error('[Update] error:', e.response?.data || e.message);
      showToast(`Erreur : ${e.response?.data?.message || e.message} ❌`, false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => { setForm(patient); setEditing(false); };

  const markNotifRead = async (id) => {
    try {
      await dossierService.markAsRead(patient?.id, id);
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n));
    } catch { setNotifs(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n)); }
  };

  const markAllRead = async () => {
    try {
      await dossierService.markAllAsRead(patient?.id);
      setNotifs(prev => prev.map(n => ({ ...n, lu: true })));
    } catch { setNotifs(prev => prev.map(n => ({ ...n, lu: true }))); }
  };

  const handleAddSuivi = async () => {
    if (!patient?.id) return;
    try {
      const res = await dossierService.addSuivi(patient.id, {
        ...newSuivi,
        date: new Date().toISOString().split('T')[0],
        poids: newSuivi.poids ? parseFloat(newSuivi.poids) : null,
        tension: newSuivi.tension ? parseInt(newSuivi.tension) : null,
        glycemie: newSuivi.glycemie ? parseFloat(newSuivi.glycemie) : null,
      });
      setSuivi(prev => [...prev, res.data]);
      setNewSuivi({ poids: '', tension: '', glycemie: '', notes: '' });
      setShowSuiviForm(false);
      showToast('Mesure ajoutée ✅');
    } catch (e) {
      showToast('Erreur ajout mesure ❌', false);
    }
  };

  const unreadCount = notifs.filter(n => !n.lu).length;

  // Formater les données suivi pour le graphique
  const suiviChart = suivi.map(s => ({
    date: s.date ? s.date.substring(0, 7) : '—',
    poids: s.poids,
    tension: s.tension,
    glycemie: s.glycemie,
  }));

  const tabs = [
    { key: 'profil',      label: 'Mon Profil',        icon: '👤' },
    { key: 'medical',     label: 'Dossier Médical',   icon: '🩺' },
    { key: 'suivi',       label: 'Suivi Santé',       icon: '📈' },
    { key: 'notifications', label: `Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`, icon: '🔔' },
    { key: 'carte',       label: 'Carte',             icon: '📍' },
    { key: 'cliniques',   label: 'Cliniques',         icon: '🏥' },
    { key: 'pharmacies',  label: 'Pharmacies',        icon: '💊' },
  ];

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes toastIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        .pd-card { animation: fadeUp 0.35s ease both; }
        .nearby-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
        .nearby-card { transition: transform 0.2s, box-shadow 0.2s; }
        .edit-btn:hover { opacity: 0.85; }
      `}</style>

      {/* ── TOAST ── */}
      {toast && (
        <div style={{ position: 'fixed', bottom: '28px', right: '28px', zIndex: 9999, padding: '14px 22px', borderRadius: '12px', background: toast.ok ? '#10b981' : '#ef4444', color: 'white', fontWeight: 600, fontSize: '0.9rem', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', animation: 'toastIn 0.3s ease' }}>
          {toast.msg}
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="pd-card" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', color: 'white', fontWeight: 700, flexShrink: 0 }}>
          {(patient?.firstName || user?.name || 'P')[0].toUpperCase()}
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.7rem', color: 'var(--text-dark)' }}>
            Bonjour, {patient ? `${patient.firstName} ${patient.lastName}` : user?.name} 👋
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-light)', fontSize: '0.9rem' }}>
            {patient ? `CIN : ${patient.cin}` : 'Bienvenue sur votre espace santé'}
          </p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
          <Link to="/book-appointment" className="btn btn-primary" style={{ textDecoration: 'none', fontSize: '0.85rem' }}>📅 Prendre RDV</Link>
          <Link to="/declare-emergency" className="btn btn-danger"  style={{ textDecoration: 'none', fontSize: '0.85rem' }}>🚨 Urgence</Link>
        </div>
      </div>

      {/* ── KPI ── */}
      <div className="pd-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { icon: <FaTint />,         label: 'Groupe sanguin', val: BLOOD_LABEL[patient?.bloodType] || '—',                              color: '#ef4444' },
          { icon: <FaUserMd />,       label: 'Médecin',        val: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Non assigné', color: '#10b981' },
          { icon: <FaHeartbeat />,    label: 'Statut',         val: patient?.status || '—',                                              color: '#3b82f6' },
          { icon: <FaCalendarCheck />,label: 'RDV à venir',    val: '0',                                                                 color: '#8b5cf6' },
        ].map((k, i) => (
          <div key={i} className="card" style={{ padding: '16px', borderLeft: `4px solid ${k.color}`, animation: `fadeUp 0.3s ease ${i*0.07}s both` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ color: k.color, fontSize: '1.1rem' }}>{k.icon}</div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{k.label}</span>
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: k.color }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* ── ALERTE NOTIFICATIONS NON LUES ── */}
      {unreadCount > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(59,130,246,0.08))',
          border: '1px solid rgba(139,92,246,0.35)',
          borderRadius: '14px', padding: '16px 20px', marginBottom: '24px',
          animation: 'slideInAlert 0.4s ease', cursor: 'pointer',
        }} onClick={() => setActiveTab('notifications')}>
          <style>{`
            @keyframes slideInAlert {
              from { opacity: 0; transform: translateY(-14px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            @keyframes bellRing {
              0%,100% { transform: rotate(0deg); }
              15% { transform: rotate(15deg); }
              30% { transform: rotate(-12deg); }
              45% { transform: rotate(10deg); }
              60% { transform: rotate(-8deg); }
              75% { transform: rotate(5deg); }
            }
            @keyframes pulseBadge {
              0%,100% { transform: scale(1); }
              50% { transform: scale(1.15); }
            }
            .alert-notif-row { transition: transform 0.15s; }
            .alert-notif-row:hover { transform: translateX(5px); }
          `}</style>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <FaBell style={{ fontSize: '1.5rem', color: '#8b5cf6', animation: 'bellRing 1.5s ease infinite' }} />
              <span style={{
                position: 'absolute', top: '-6px', right: '-8px',
                background: '#ef4444', color: 'white', borderRadius: '50%',
                width: '18px', height: '18px', fontSize: '0.65rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'pulseBadge 1.2s ease infinite',
              }}>{unreadCount}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#5b21b6', marginBottom: '4px' }}>
                {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''} notification{unreadCount > 1 ? 's' : ''}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                {notifs.filter(n => !n.lu).slice(0, 2).map((n, i) => (
                  <div key={i} className="alert-notif-row" style={{ marginTop: '3px' }}>
                    💊 {n.message?.substring(0, 60)}{n.message?.length > 60 ? '...' : ''}
                  </div>
                ))}
              </div>
            </div>
            <span style={{ fontSize: '0.8rem', color: '#8b5cf6', fontWeight: 600, whiteSpace: 'nowrap' }}>
              Voir tout →
            </span>
          </div>
        </div>
      )}

      {/* ── TABS ── */}
      <div style={{ display: 'flex', gap: '6px', background: 'var(--card-bg)', padding: '6px', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '24px', flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 16px', borderRadius: '8px', border: 'none', fontSize: '0.85rem', fontWeight: 500, background: activeTab === t.key ? 'var(--primary-blue)' : 'transparent', color: activeTab === t.key ? 'white' : 'var(--text-light)', transition: 'all 0.15s' }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB PROFIL ── */}
      {activeTab === 'profil' && (
        <div style={{ animation: 'fadeUp 0.3s ease' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

            {/* Infos personnelles */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-dark)' }}>Informations personnelles</h3>
                {!editing && (
                  <button className="edit-btn" onClick={() => setEditing(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px', borderRadius: '8px', border: 'none', background: 'var(--primary-blue)', color: 'white', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                    <FaEdit /> Modifier
                  </button>
                )}
              </div>

              {editing ? (
                <div>
                  <Field label="Prénom"    name="firstName" value={form.firstName} onChange={handleChange} />
                  <Field label="Nom"       name="lastName"  value={form.lastName}  onChange={handleChange} />
                  <Field label="Email"     name="email"     value={form.email}     onChange={handleChange} type="email" />
                  <Field label="Téléphone" name="phone"     value={form.phone}     onChange={handleChange} />
                  <Field label="Adresse"   name="address"   value={form.address}   onChange={handleChange} />
                  <Field label="Date de naissance" name="birthDate" value={form.birthDate} onChange={handleChange} type="date" />
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button onClick={handleSave} disabled={saving} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '8px', border: 'none', background: '#10b981', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                      <FaSave /> {saving ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                    <button onClick={handleCancel} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-light)', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                      <FaTimes /> Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <InfoRow icon={<FaIdCard />}       label="Nom complet"      value={patient ? `${patient.firstName} ${patient.lastName}` : user?.name} />
                  <InfoRow icon={<FaIdCard />}       label="CIN"              value={patient?.cin} />
                  <InfoRow icon={<FaEnvelope />}     label="Email"            value={patient?.email || user?.email}  color="#8b5cf6" />
                  <InfoRow icon={<FaPhone />}        label="Téléphone"        value={patient?.phone}                 color="#10b981" />
                  <InfoRow icon={<FaBirthdayCake />} label="Date naissance"   value={patient?.birthDate}             color="#f59e0b" />
                  <InfoRow icon={<FaHome />}         label="Adresse"          value={patient?.address}               color="#6366f1" />
                </>
              )}
            </div>

            {/* Médecin traitant */}
            <div className="card">
              <h3 style={{ margin: '0 0 16px', fontSize: '1rem', color: 'var(--text-dark)' }}>Mon médecin traitant</h3>
              {doctor ? (
                <>
                  <InfoRow icon={<FaUserMd />}       label="Nom"        value={`Dr. ${doctor.firstName} ${doctor.lastName}`} color="#10b981" />
                  <InfoRow icon={<FaFileMedical />}  label="Spécialité" value={doctor.speciality || doctor.specialty}        color="#3b82f6" />
                  <InfoRow icon={<FaPhone />}        label="Téléphone"  value={doctor.phone}                                 color="#10b981" />
                  <InfoRow icon={<FaEnvelope />}     label="Email"      value={doctor.email}                                 color="#8b5cf6" />
                  <InfoRow icon={<FaMapMarkerAlt />} label="Disponible" value={doctor.available ? '✅ Oui' : '❌ Non'}       color={doctor.available ? '#10b981' : '#ef4444'} />
                </>
              ) : (
                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-light)' }}>
                  <FaUserMd style={{ fontSize: '2.5rem', marginBottom: '10px', opacity: 0.25 }} />
                  <p style={{ fontWeight: 600 }}>Aucun médecin assigné</p>
                  <p style={{ fontSize: '0.8rem' }}>Contactez l'administration</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB DOSSIER MÉDICAL ── */}
      {activeTab === 'medical' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', animation: 'fadeUp 0.3s ease' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-dark)' }}>Informations médicales</h3>
              {!editing && (
                <button className="edit-btn" onClick={() => { setEditing(true); setActiveTab('medical'); }} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px', borderRadius: '8px', border: 'none', background: 'var(--primary-blue)', color: 'white', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  <FaEdit /> Modifier
                </button>
              )}
            </div>

            {editing ? (
              <div>
                <Field label="Groupe sanguin" name="bloodType"   value={form.bloodType}   onChange={handleChange} options={BLOOD_TYPES} />
                <Field label="Allergies"      name="allergies"   value={form.allergies}   onChange={handleChange} />
                <Field label="Antécédents"    name="antecedents" value={form.antecedents} onChange={handleChange} />
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button onClick={handleSave} disabled={saving} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '8px', border: 'none', background: '#10b981', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                    <FaSave /> {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                  <button onClick={handleCancel} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-light)', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                    <FaTimes /> Annuler
                  </button>
                </div>
              </div>
            ) : (
              <>
                <InfoRow icon={<FaTint />}        label="Groupe sanguin" value={BLOOD_LABEL[patient?.bloodType] || '—'} color="#ef4444" />
                <InfoRow icon={<FaAllergies />}   label="Allergies"      value={patient?.allergies || 'Aucune connue'}  color="#f59e0b" />
                <InfoRow icon={<FaFileMedical />} label="Antécédents"    value={patient?.antecedents || 'Aucun'}         color="#8b5cf6" />
                <InfoRow icon={<FaHeartbeat />}   label="Statut"         value={patient?.status}                         color="#3b82f6" />
              </>
            )}
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', color: 'var(--text-dark)' }}>Résumé santé</h3>
            {[
              { label: 'Groupe sanguin',  val: BLOOD_LABEL[patient?.bloodType] || '—',                                    color: '#ef4444', bg: '#fef2f2' },
              { label: 'Allergies',       val: patient?.allergies   ? '⚠️ Oui' : '✅ Aucune', color: patient?.allergies   ? '#f59e0b' : '#10b981', bg: patient?.allergies   ? '#fffbeb' : '#f0fdf4' },
              { label: 'Antécédents',     val: patient?.antecedents ? '📋 Oui' : '✅ Aucun',  color: patient?.antecedents ? '#8b5cf6' : '#10b981', bg: patient?.antecedents ? '#f5f3ff' : '#f0fdf4' },
              { label: 'Médecin assigné', val: doctor ? '✅ Oui' : '❌ Non',                   color: doctor ? '#10b981' : '#ef4444',               bg: doctor ? '#f0fdf4' : '#fef2f2' },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '10px', background: s.bg, marginBottom: '8px' }}>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-dark)' }}>{s.label}</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: s.color }}>{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB SUIVI SANTÉ ── */}
      {activeTab === 'suivi' && (
        <div style={{ animation: 'fadeUp 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { key: 'poids',    label: 'Poids (kg)',     color: '#3b82f6' },
                { key: 'tension',  label: 'Tension (mmHg)', color: '#ef4444' },
                { key: 'glycemie', label: 'Glycémie (g/L)', color: '#10b981' },
              ].map(m => (
                <button key={m.key} onClick={() => setActiveSuivi(m.key)} style={{
                  padding: '8px 18px', borderRadius: '8px',
                  border: `2px solid ${activeSuivi === m.key ? m.color : 'var(--border-color)'}`,
                  background: activeSuivi === m.key ? `${m.color}15` : 'transparent',
                  color: activeSuivi === m.key ? m.color : 'var(--text-light)',
                  fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.15s',
                }}>{m.label}</button>
              ))}
            </div>
            <button onClick={() => setShowSuiviForm(!showSuiviForm)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'var(--primary-blue)', color: 'white', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
              <FaPlus /> Ajouter mesure
            </button>
          </div>

          {/* Formulaire ajout mesure */}
          {showSuiviForm && (
            <div className="card" style={{ marginBottom: '16px', padding: '20px', border: '1px solid var(--primary-blue)', animation: 'fadeUp 0.2s ease' }}>
              <h4 style={{ margin: '0 0 14px', color: 'var(--text-dark)' }}>Nouvelle mesure</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' }}>
                {[
                  { label: 'Poids (kg)',     key: 'poids',    placeholder: 'ex: 70.5' },
                  { label: 'Tension (mmHg)', key: 'tension',  placeholder: 'ex: 120'  },
                  { label: 'Glycémie (g/L)', key: 'glycemie', placeholder: 'ex: 0.95' },
                  { label: 'Notes',          key: 'notes',    placeholder: 'Optionnel' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>{f.label}</label>
                    <input value={newSuivi[f.key]} onChange={e => setNewSuivi(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.88rem', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
                <button onClick={handleAddSuivi} style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: '#10b981', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Enregistrer</button>
                <button onClick={() => setShowSuiviForm(false)} style={{ padding: '8px 20px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-light)', cursor: 'pointer' }}>Annuler</button>
              </div>
            </div>
          )}

          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '20px', color: 'var(--text-dark)' }}>
              📈 Évolution — {activeSuivi === 'poids' ? 'Poids' : activeSuivi === 'tension' ? 'Tension artérielle' : 'Glycémie'}
              <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginLeft: '10px' }}>{suiviChart.length} mesure{suiviChart.length !== 1 ? 's' : ''}</span>
            </h3>
            {suiviChart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>
                <FaHeartbeat style={{ fontSize: '2rem', opacity: 0.2, marginBottom: '10px' }} />
                <p>Aucune mesure enregistrée</p>
                <p style={{ fontSize: '0.8rem' }}>Cliquez sur "Ajouter mesure" pour commencer</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={suiviChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--text-light)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-light)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Legend />
                  {activeSuivi === 'poids'    && <Line type="monotone" dataKey="poids"    stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Poids (kg)"      connectNulls />}
                  {activeSuivi === 'tension'  && <Line type="monotone" dataKey="tension"  stroke="#ef4444" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Tension (mmHg)" connectNulls />}
                  {activeSuivi === 'glycemie' && <Line type="monotone" dataKey="glycemie" stroke="#10b981" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Glycémie (g/L)" connectNulls />}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {suiviChart.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
              {[
                { icon: <FaWeight />,         label: 'Dernier poids',     val: suivi.at(-1)?.poids    ? `${suivi.at(-1).poids} kg`      : '—', color: '#3b82f6' },
                { icon: <FaHeartbeat />,       label: 'Dernière tension',  val: suivi.at(-1)?.tension  ? `${suivi.at(-1).tension} mmHg`  : '—', color: '#ef4444' },
                { icon: <FaThermometerHalf />, label: 'Dernière glycémie', val: suivi.at(-1)?.glycemie ? `${suivi.at(-1).glycemie} g/L`  : '—', color: '#10b981' },
              ].map((s, i) => (
                <div key={i} className="card" style={{ padding: '18px', borderLeft: `4px solid ${s.color}`, animation: `fadeUp 0.3s ease ${i*0.08}s both` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ color: s.color, fontSize: '1.1rem' }}>{s.icon}</div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>{s.label}</span>
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: s.color }}>{s.val}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB NOTIFICATIONS ── */}
      {activeTab === 'notifications' && (
        <div style={{ animation: 'fadeUp 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-dark)' }}>
              🔔 Notifications {unreadCount > 0 && <span style={{ background: '#ef4444', color: 'white', borderRadius: '20px', padding: '2px 8px', fontSize: '0.75rem', marginLeft: '8px' }}>{unreadCount} nouvelles</span>}
            </h3>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-light)', fontSize: '0.82rem', cursor: 'pointer' }}>
                Tout marquer lu
              </button>
            )}
          </div>

          {notifs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-light)' }}>
              <FaBell style={{ fontSize: '2.5rem', opacity: 0.2, marginBottom: '12px' }} />
              <p style={{ fontWeight: 600 }}>Aucune notification</p>
              <p style={{ fontSize: '0.8rem' }}>Vous êtes à jour !</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {notifs.map((n, i) => {
                const typeColors = { RDV: '#3b82f6', MEDICAMENT: '#10b981', MESSAGE: '#8b5cf6', ALERTE: '#ef4444' };
                const typeIcons  = { RDV: '📅', MEDICAMENT: '💊', MESSAGE: '💬', ALERTE: '⚠️' };
                const color = n.color || typeColors[n.type] || '#6b7280';
                const icon  = n.icon  || typeIcons[n.type]  || '🔔';
                const isRead = n.lu;
                return (
                  <div key={n.id} onClick={() => markNotifRead(n.id)} style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '14px 18px', borderRadius: '12px', cursor: 'pointer',
                    background: isRead ? 'var(--card-bg)' : `${color}10`,
                    border: `1px solid ${isRead ? 'var(--border-color)' : `${color}40`}`,
                    animation: `fadeUp 0.3s ease ${i*0.06}s both`,
                    transition: 'transform 0.15s',
                  }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                      {icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: isRead ? 400 : 600, color: 'var(--text-dark)' }}>{n.message}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '3px' }}>
                        {n.dateCreation ? new Date(n.dateCreation).toLocaleString('fr-FR') : ''}
                      </div>
                    </div>
                    {!isRead && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0 }} />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TAB CARTE ── */}
      {activeTab === 'carte' && (
        <div style={{ animation: 'fadeUp 0.3s ease' }}>
          <p style={{ color: 'var(--text-light)', marginBottom: '16px', fontSize: '0.9rem' }}>
            <FaMapMarkerAlt style={{ marginRight: '6px', color: '#ef4444' }} />
            Localisation de votre médecin traitant et des établissements proches
          </p>

          {/* Carte OpenStreetMap via iframe */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '20px' }}>
            <iframe
              title="Carte médecin"
              width="100%"
              height="380"
              style={{ border: 'none', display: 'block' }}
              src="https://www.openstreetmap.org/export/embed.html?bbox=10.1500%2C36.7900%2C10.2200%2C36.8500&layer=mapnik&marker=36.8190%2C10.1658"
              allowFullScreen
            />
          </div>

          {/* Liste des lieux sur la carte */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px' }}>
            {[
              { name: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Médecin traitant', type: 'Médecin', color: '#10b981', icon: '🩺' },
              ...NEARBY_CLINICS.slice(0, 2).map(c => ({ name: c.name, type: `Clinique · ${c.distance}`, color: '#3b82f6', icon: '🏥' })),
            ].map((p, i) => (
              <div key={i} className="card" style={{ padding: '14px', display: 'flex', alignItems: 'center', gap: '12px', animation: `fadeUp 0.3s ease ${i*0.08}s both` }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: `${p.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                  {p.icon}
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-dark)' }}>{p.name}</div>
                  <div style={{ fontSize: '0.75rem', color: p.color, fontWeight: 500 }}>{p.type}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB CLINIQUES ── */}
      {activeTab === 'cliniques' && (
        <div style={{ animation: 'fadeUp 0.3s ease' }}>
          <p style={{ color: 'var(--text-light)', marginBottom: '20px', fontSize: '0.9rem' }}>
            <FaMapMarkerAlt style={{ marginRight: '6px', color: 'var(--primary-blue)' }} />
            Cliniques et hôpitaux proches de votre localisation
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
            {NEARBY_CLINICS.map((c, i) => (
              <div key={i} className="card nearby-card" style={{ padding: '20px', animation: `fadeUp 0.3s ease ${i*0.08}s both` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6', fontSize: '1.3rem' }}>
                    <FaHospital />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)' }}>{c.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: 600 }}>{c.distance}</div>
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '6px' }}><FaMapMarkerAlt style={{ marginRight: '4px' }} />{c.address}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}><FaPhone style={{ marginRight: '4px' }} />{c.phone}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB PHARMACIES ── */}
      {activeTab === 'pharmacies' && (
        <div style={{ animation: 'fadeUp 0.3s ease' }}>
          <p style={{ color: 'var(--text-light)', marginBottom: '20px', fontSize: '0.9rem' }}>
            <FaPills style={{ marginRight: '6px', color: '#10b981' }} />
            Pharmacies proches — horaires et disponibilité
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
            {NEARBY_PHARMACIES.map((p, i) => (
              <div key={i} className="card nearby-card" style={{ padding: '20px', animation: `fadeUp 0.3s ease ${i*0.08}s both`, borderTop: `3px solid ${p.open ? '#10b981' : '#ef4444'}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: p.open ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.open ? '#10b981' : '#ef4444', fontSize: '1.3rem' }}>
                    <FaPills />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)' }}>{p.name}</div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '20px', background: p.open ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: p.open ? '#10b981' : '#ef4444' }}>
                      {p.open ? '✅ Ouvert' : '❌ Fermé'}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '6px' }}><FaMapMarkerAlt style={{ marginRight: '4px' }} />{p.address}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}><FaPhone style={{ marginRight: '4px' }} />{p.phone}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
