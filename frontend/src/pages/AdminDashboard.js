// src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { patientService, doctorService } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  ResponsiveContainer, LineChart, Line, CartesianGrid, Legend,
} from 'recharts';

const EVOLUTION_DATA = [
  { mois: 'Sep', patients: 2,  medecins: 3  },
  { mois: 'Oct', patients: 5,  medecins: 4  },
  { mois: 'Nov', patients: 8,  medecins: 6  },
  { mois: 'Dec', patients: 10, medecins: 7  },
  { mois: 'Jan', patients: 14, medecins: 9  },
  { mois: 'Fev', patients: 18, medecins: 10 },
  { mois: 'Mar', patients: 24, medecins: 11 },
  { mois: 'Avr', patients: 28, medecins: 12 },
];

const SEVERITY_COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

const getActivityLog = (patients, doctors) => {
  const logs = [];
  patients.slice(-3).reverse().forEach(p => {
    logs.push({ icon: '👤', msg: `Patient enregistré : ${p.firstName} ${p.lastName}`, time: 'Récent', color: 'var(--primary-blue)' });
  });
  patients.filter(p => !p.doctorId).forEach(p => {
    logs.push({ icon: '⚠️', msg: `Patient sans médecin : ${p.firstName} ${p.lastName}`, time: 'En attente', color: 'var(--warning-color)' });
  });
  doctors.filter(d => d.patientCount >= 3).forEach(d => {
    logs.push({ icon: '🔥', msg: `Dr. ${d.lastName} surchargé (${d.patientCount} patients)`, time: 'Alerte', color: 'var(--danger-color)' });
  });
  if (logs.length === 0) {
    logs.push({ icon: '✅', msg: 'Aucune activité récente à signaler', time: 'Maintenant', color: 'var(--success-color)' });
  }
  return logs.slice(0, 8);
};

export default function AdminDashboard() {
  const [patients,       setPatients]       = useState([]);
  const [doctors,        setDoctors]        = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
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

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner"></div>
    </div>
  );

  if (error) return (
    <div className="card" style={{ color: 'var(--danger-color)', textAlign: 'center', padding: '40px' }}>
      Erreur : {error}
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
    { name: 'Actifs',    value: patients.filter(p => p.status === 'ACTIVE').length   },
    { name: 'Inactifs',  value: patients.filter(p => p.status === 'INACTIVE').length },
    { name: 'Archivés',  value: patients.filter(p => p.status === 'ARCHIVED').length },
  ].filter(x => x.value > 0);

  const doctorLoadData = doctors.slice(0, 8).map(d => ({
    name: `Dr. ${d.lastName}`,
    patients: d.patientCount,
  }));

  const kpis = [
    {
      icon: '👥', num: patients.length, label: 'Total Patients',
      sub: `${activePatients} actifs`, trend: '+3 ce mois',
      color: 'var(--primary-blue)', bg: 'rgba(37,99,235,0.08)',
    },
    {
      icon: '🩺', num: doctors.length, label: 'Total Médecins',
      sub: `${activeDoctors} actifs`, trend: '+1 ce mois',
      color: 'var(--success-color)', bg: 'rgba(16,185,129,0.08)',
    },
    {
      icon: '🔗', num: patients.filter(p => p.doctorId).length, label: 'Patients assignés',
      sub: 'à un médecin', trend: `${unassignedPatients.length} en attente`,
      color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)',
    },
    {
      icon: '📊', num: doctors.length > 0 ? Math.round(patients.length / doctors.length * 10) / 10 : 0,
      label: 'Patients/Médecin', sub: 'ratio moyen', trend: 'ratio cible: 5',
      color: 'var(--warning-color)', bg: 'rgba(245,158,11,0.08)',
    },
    {
      icon: '⚠️', num: alertCount, label: 'Alertes actives',
      sub: 'nécessitent action', trend: `${unassignedPatients.length} non assignés`,
      color: 'var(--danger-color)', bg: 'rgba(239,68,68,0.08)',
    },
  ];

  const sections = [
    { key: 'overview',   label: 'Vue globale',   icon: '◈' },
    { key: 'alerts',     label: 'Alertes',        icon: '⚠️', badge: alertCount },
    { key: 'evolution',  label: 'Évolution',      icon: '📈' },
    { key: 'activity',   label: 'Activité',       icon: '🕐' },
    { key: 'unassigned', label: 'Non assignés',   icon: '👤', badge: unassignedPatients.length },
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
    } catch (e) { alert('Erreur : ' + e.message); }
  };

  return (
    <div className="fade-in">

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-dark)' }}>Tableau de bord</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-light)', fontSize: '0.9rem' }}>Vue globale du système de santé</p>
        </div>
        {assignSuccess && (
          <span style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success-color)', padding: '8px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 500, border: '1px solid rgba(16,185,129,0.3)' }}>
            ✓ {assignSuccess} assigné avec succès
          </span>
        )}
      </div>

      {/* ── BANNIÈRE ALERTE ── */}
      {unassignedPatients.length > 0 && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '12px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem' }}>🚨</span>
            <div>
              <span style={{ fontWeight: 600, color: 'var(--danger-color)', fontSize: '0.9rem' }}>
                {unassignedPatients.length} patient(s) sans médecin assigné
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginLeft: '10px' }}>Action requise</span>
            </div>
          </div>
          <button
            onClick={() => setActiveSection('alerts')}
            className="btn btn-primary"
            style={{ fontSize: '0.82rem', padding: '6px 14px' }}
          >
            Voir les alertes →
          </button>
        </div>
      )}

      {/* ── NAVIGATION SECTIONS ── */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '24px', background: 'var(--card-bg)', padding: '6px', borderRadius: '14px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
        {sections.map(s => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            style={{
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '8px 16px', borderRadius: '10px',
              border: 'none', fontSize: '0.85rem', fontWeight: 500,
              transition: 'all 0.15s',
              background: activeSection === s.key ? 'var(--primary-blue)' : 'transparent',
              color: activeSection === s.key ? 'white' : 'var(--text-light)',
            }}
          >
            {s.icon} {s.label}
            {s.badge > 0 && (
              <span style={{ background: activeSection === s.key ? 'rgba(255,255,255,0.3)' : 'var(--danger-color)', color: 'white', fontSize: '0.7rem', fontWeight: 700, padding: '1px 7px', borderRadius: '20px' }}>
                {s.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── KPI CARDS ── */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        {kpis.map((k, i) => (
          <div key={i} className="card" style={{ borderLeft: `4px solid ${k.color}`, padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: k.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                {k.icon}
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{k.label}</div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: k.color, lineHeight: 1, marginBottom: '4px' }}>{k.num}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginBottom: '2px' }}>{k.sub}</div>
            <div style={{ fontSize: '0.78rem', color: k.color, fontWeight: 500 }}>{k.trend}</div>
          </div>
        ))}
      </div>

      {/* ── SECTION VUE GLOBALE ── */}
      {activeSection === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '20px', color: 'var(--text-dark)' }}>Charge par médecin</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={doctorLoadData} barSize={28}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-light)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-light)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                  <Bar dataKey="patients" fill="var(--primary-blue)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '20px', color: 'var(--text-dark)' }}>Statuts patients</h2>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={patientStatusData} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}>
                    {patientStatusData.map((_, i) => <Cell key={i} fill={SEVERITY_COLORS[i % SEVERITY_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '20px', color: 'var(--text-dark)' }}>Spécialités médicales</h2>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={specialityData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value"
                    label={({ name, value }) => `${name} (${value})`}>
                    {specialityData.map((_, i) => <Cell key={i} fill={SEVERITY_COLORS[i % SEVERITY_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-dark)' }}>Médecins récents</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {doctors.slice(0, 6).map(d => (
                  <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '10px', background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--success-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
                      {d.firstName[0]}{d.lastName[0]}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '2px' }}>Dr. {d.firstName} {d.lastName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{d.speciality} · {d.patientCount} patients</div>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px', borderRadius: '20px', background: d.status === 'ACTIVE' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: d.status === 'ACTIVE' ? 'var(--success-color)' : 'var(--warning-color)' }}>
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SECTION ALERTES ── */}
      {activeSection === 'alerts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {unassignedPatients.length > 0 && (
            <div className="card" style={{ borderLeft: '4px solid var(--danger-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>⚠️</div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--danger-color)', margin: 0 }}>Patients sans médecin assigné</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', margin: 0 }}>{unassignedPatients.length} patient(s) nécessitent une assignation</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {unassignedPatients.map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(239,68,68,0.15)', color: 'var(--danger-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
                      {p.firstName[0]}{p.lastName[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)' }}>{p.firstName} {p.lastName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{p.email} · {p.status}</div>
                    </div>
                    <button className="btn btn-primary" style={{ fontSize: '0.82rem', padding: '6px 14px' }} onClick={() => setAssignModal(p)}>
                      🔗 Assigner
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {overloadedDoctors.length > 0 && (
            <div className="card" style={{ borderLeft: '4px solid var(--warning-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🔥</div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--warning-color)', margin: 0 }}>Médecins surchargés</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', margin: 0 }}>{overloadedDoctors.length} médecin(s) avec &gt;= 3 patients</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {overloadedDoctors.map(d => (
                  <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(245,158,11,0.15)', color: 'var(--warning-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
                      {d.firstName[0]}{d.lastName[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)' }}>Dr. {d.firstName} {d.lastName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{d.speciality}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--warning-color)' }}>{d.patientCount}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>patients</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {alertCount === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
              <h3 style={{ color: 'var(--success-color)', fontSize: '1.1rem', fontWeight: 500, marginBottom: '8px' }}>Aucune alerte active</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Tous les patients sont assignés et aucun médecin n'est surchargé.</p>
            </div>
          )}
        </div>
      )}

      {/* ── SECTION ÉVOLUTION ── */}
      {activeSection === 'evolution' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: '20px', color: 'var(--text-dark)' }}>📈 Évolution des inscriptions</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={EVOLUTION_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="mois" tick={{ fontSize: 12, fill: 'var(--text-light)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-light)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                <Legend />
                <Line type="monotone" dataKey="patients" stroke="var(--primary-blue)" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Patients" />
                <Line type="monotone" dataKey="medecins" stroke="var(--success-color)" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} name="Médecins" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-dark)' }}>📅 Cette semaine</h2>
              {[
                { label: 'Nouveaux patients',  val: '+' + patients.slice(-7).length, color: 'var(--primary-blue)' },
                { label: 'Patients assignés',  val: patients.filter(p => p.doctorId).length + '', color: 'var(--success-color)' },
                { label: 'Non assignés',       val: unassignedPatients.length + '', color: 'var(--danger-color)' },
                { label: 'Alertes actives',    val: alertCount + '', color: 'var(--warning-color)' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none' }}>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-light)' }}>{s.label}</span>
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: s.color }}>{s.val}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-dark)' }}>📊 Taux d'occupation médecins</h2>
              {doctors.slice(0, 5).map(d => {
                const pct = Math.min(100, Math.round((d.patientCount / 5) * 100));
                const barColor = pct >= 80 ? 'var(--danger-color)' : pct >= 60 ? 'var(--warning-color)' : 'var(--success-color)';
                return (
                  <div key={d.id} style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '5px' }}>
                      <span>Dr. {d.lastName}</span>
                      <span style={{ color: barColor, fontWeight: 600 }}>{pct}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: '4px', transition: 'width 0.8s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── SECTION ACTIVITÉ ── */}
      {activeSection === 'activity' && (
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '24px', color: 'var(--text-dark)' }}>🕐 Journal d'activité récente</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {getActivityLog(patients, doctors).map((log, i, arr) => (
              <div key={i} style={{ display: 'flex', gap: '16px', paddingBottom: '20px', position: 'relative' }}>
                {i < arr.length - 1 && (
                  <div style={{ position: 'absolute', left: '19px', top: '40px', bottom: 0, width: '2px', background: 'var(--border-color)' }} />
                )}
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-color)', border: `2px solid var(--border-color)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0, zIndex: 1 }}>
                  {log.icon}
                </div>
                <div style={{ flex: 1, paddingTop: '8px' }}>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-dark)', fontWeight: 500, marginBottom: '3px' }}>{log.msg}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{log.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION NON ASSIGNÉS ── */}
      {activeSection === 'unassigned' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1rem', color: 'var(--text-dark)', margin: 0 }}>👤 Patients sans médecin assigné</h2>
            <span style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger-color)', padding: '4px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
              {unassignedPatients.length} en attente
            </span>
          </div>
          {unassignedPatients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-light)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>✅</div>
              <div style={{ fontWeight: 500, color: 'var(--success-color)' }}>Tous les patients sont assignés !</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: '12px' }}>
              {unassignedPatients.map(p => (
                <div key={p.id} style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px 18px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(37,99,235,0.1)', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0 }}>
                      {p.firstName[0]}{p.lastName[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-dark)', fontSize: '0.9rem' }}>{p.firstName} {p.lastName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{p.email}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    {p.cin && <span style={{ fontSize: '0.72rem', background: 'rgba(37,99,235,0.1)', color: 'var(--primary-blue)', padding: '2px 10px', borderRadius: '20px' }}>CIN: {p.cin}</span>}
                    <span style={{ fontSize: '0.72rem', background: 'rgba(245,158,11,0.1)', color: 'var(--warning-color)', padding: '2px 10px', borderRadius: '20px' }}>Non assigné</span>
                  </div>
                  <button className="btn btn-primary" style={{ width: '100%', fontSize: '0.82rem', padding: '8px' }} onClick={() => setAssignModal(p)}>
                    🔗 Assigner un médecin
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── MODAL ASSIGNATION ── */}
      {assignModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={e => { if (e.target === e.currentTarget) setAssignModal(null); }}>
          <div className="card" style={{ width: '420px', padding: '32px', boxShadow: 'var(--shadow-lg)', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>🔗 Assigner un médecin</h3>
              <button onClick={() => setAssignModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', fontSize: '1.4rem', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px 16px', marginBottom: '20px' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '4px' }}>Patient</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>{assignModal.firstName} {assignModal.lastName}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{assignModal.email}</div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-light)', marginBottom: '8px' }}>Choisir un médecin</label>
              <select
                value={selectedDoctor}
                onChange={e => setSelectedDoctor(e.target.value)}
                className="form-select"
                style={{ width: '100%' }}
              >
                <option value="">-- Sélectionner --</option>
                {doctors.filter(d => d.status === 'ACTIVE').map(d => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.firstName} {d.lastName} - {d.speciality} ({d.patientCount} patients)
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setAssignModal(null)} className="btn" style={{ flex: 1, color: 'var(--text-light)', border: '1px solid var(--border-color)' }}>
                Annuler
              </button>
              <button onClick={handleAssign} disabled={!selectedDoctor} className="btn btn-primary" style={{ flex: 2, opacity: selectedDoctor ? 1 : 0.5, cursor: selectedDoctor ? 'pointer' : 'not-allowed' }}>
                Confirmer l'assignation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
