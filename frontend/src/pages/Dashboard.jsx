// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { patientService, doctorService } from '../services/api';
import { useAuth } from '../context/AuthContext';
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

const COLORS = ['#2563eb', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

// Normalise la réponse axios (pagination Spring ou tableau direct)
const extractList = (res) => {
  const d = res.data;
  if (Array.isArray(d))          return d;
  if (Array.isArray(d?.content)) return d.content;
  if (Array.isArray(d?.data))    return d.data;
  return [];
};

export default function Dashboard() {
  const [patients,      setPatients]      = useState([]);
  const [doctors,       setDoctors]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [activeSection, setActiveSection] = useState('overview');
  const { initialized, authenticated } = useAuth();

  useEffect(() => {
    if (!initialized || !authenticated) return;
    const fetchData = async () => {
      try {
        const [pRes, dRes] = await Promise.all([
          patientService.getAll(),
          doctorService.getAll(),
        ]);
        setPatients(extractList(pRes));
        setDoctors(extractList(dRes));
      } catch (e) {
        setError(e.response?.data?.message || e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [initialized, authenticated]);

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

  // ── Stats calculées depuis le vrai backend ──
  const activePatients = patients.filter(p => p.status === 'ACTIVE').length;
  const activeDoctors  = doctors.filter(d => d.available).length;
  const unassigned     = patients.filter(p => !p.doctorId);
  const alertCount     = unassigned.length;

  const patientStatusData = [
    { name: 'Actifs',   value: patients.filter(p => p.status === 'ACTIVE').length   },
    { name: 'Inactifs', value: patients.filter(p => p.status === 'INACTIVE').length },
    { name: 'Archivés', value: patients.filter(p => p.status === 'ARCHIVED').length },
  ].filter(x => x.value > 0);

  const specialityData = doctors.reduce((acc, d) => {
    const key = d.speciality || d.specialty || 'Autre';
    const found = acc.find(x => x.name === key);
    if (found) found.value++; else acc.push({ name: key, value: 1 });
    return acc;
  }, []);

  const doctorLoadData = doctors.slice(0, 8).map(d => ({
    name: d.firstName ? `Dr. ${d.lastName}` : (d.name || 'Médecin'),
    patients: d.patientCount || 0,
  }));

  const doctorFullName = (d) =>
    d.firstName ? `Dr. ${d.firstName} ${d.lastName}` : (d.name || 'Médecin');

  const kpis = [
    {
      icon: '👥', num: patients.length, label: 'Total Patients',
      sub: `${activePatients} actifs`, trend: '+3 ce mois',
      color: 'var(--primary-blue)', bg: 'rgba(37,99,235,0.08)',
    },
    {
      icon: '🩺', num: doctors.length, label: 'Total Médecins',
      sub: `${activeDoctors} disponibles`, trend: '+1 ce mois',
      color: 'var(--success-color)', bg: 'rgba(16,185,129,0.08)',
    },
    {
      icon: '🔗', num: patients.filter(p => p.doctorId).length, label: 'Patients assignés',
      sub: 'à un médecin', trend: `${unassigned.length} en attente`,
      color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)',
    },
    {
      icon: '📊',
      num: doctors.length > 0 ? Math.round(patients.length / doctors.length * 10) / 10 : 0,
      label: 'Patients/Médecin', sub: 'ratio moyen', trend: 'ratio cible: 5',
      color: 'var(--warning-color)', bg: 'rgba(245,158,11,0.08)',
    },
    {
      icon: '⚠️', num: alertCount, label: 'Alertes actives',
      sub: 'nécessitent action', trend: `${unassigned.length} non assignés`,
      color: 'var(--danger-color)', bg: 'rgba(239,68,68,0.08)',
    },
  ];

  const sections = [
    { key: 'overview',  label: 'Vue globale', icon: '◈' },
    { key: 'evolution', label: 'Évolution',   icon: '📈' },
    { key: 'activity',  label: 'Activité',    icon: '🕐' },
  ];

  return (
    <div className="fade-in">

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-dark)' }}>Tableau de bord</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-light)', fontSize: '0.9rem' }}>Vue globale du système de santé</p>
        </div>
      </div>

      {/* ── ALERTES PATIENTS NON ASSIGNÉS ── */}
      {unassigned.length > 0 && (
        <div style={{
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: '12px', padding: '16px 20px', marginBottom: '24px',
          display: 'flex', flexDirection: 'column', gap: '10px',
          animation: 'slideInAlert 0.4s ease',
        }}>
          <style>{`
            @keyframes slideInAlert {
              from { opacity: 0; transform: translateY(-12px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            @keyframes pulseDot {
              0%, 100% { opacity: 1; transform: scale(1); }
              50%       { opacity: 0.4; transform: scale(1.4); }
            }
            @keyframes shimmer {
              0%   { background-position: -400px 0; }
              100% { background-position: 400px 0; }
            }
            .alert-row {
              transition: transform 0.15s, box-shadow 0.15s;
            }
            .alert-row:hover {
              transform: translateX(4px);
              box-shadow: 0 2px 8px rgba(239,68,68,0.15);
            }
          `}</style>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.2rem', animation: 'pulseDot 1.5s infinite' }}>⚠️</span>
            <strong style={{ color: 'var(--danger-color)', fontSize: '0.95rem' }}>
              {unassigned.length} patient{unassigned.length > 1 ? 's' : ''} non assigné{unassigned.length > 1 ? 's' : ''} à un médecin
            </strong>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {unassigned.slice(0, 5).map((p, i) => (
              <div key={i} className="alert-row" style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                background: 'white', borderRadius: '8px', padding: '8px 14px',
                border: '1px solid rgba(239,68,68,0.15)', fontSize: '0.85rem',
                animation: `slideInAlert 0.3s ease ${i * 0.07}s both`,
              }}>
                <span style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  background: 'var(--danger-color)', flexShrink: 0,
                  animation: 'pulseDot 1.5s infinite',
                  animationDelay: `${i * 0.2}s`,
                }} />
                <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>
                  {p.firstName} {p.lastName}
                </span>
                <span style={{ color: 'var(--text-light)' }}>— aucun médecin assigné</span>
              </div>
            ))}
            {unassigned.length > 5 && (
              <div style={{ fontSize: '0.8rem', color: 'var(--danger-color)', paddingLeft: '14px' }}>
                + {unassigned.length - 5} autre{unassigned.length - 5 > 1 ? 's' : ''}...
              </div>
            )}
          </div>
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
                    {patientStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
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
                    {specialityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-dark)' }}>Médecins</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {doctors.slice(0, 6).map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '10px', background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--success-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>
                      {(d.firstName || d.name || 'D')[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '2px' }}>
                        {doctorFullName(d)}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                        {d.speciality || d.specialty || '—'}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px', borderRadius: '20px', background: d.available ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: d.available ? 'var(--success-color)' : 'var(--danger-color)' }}>
                      {d.available ? 'Disponible' : 'Occupé'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
              <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-dark)' }}>📅 Résumé</h2>
              {[
                { label: 'Total patients',       val: patients.length + '', color: 'var(--primary-blue)'  },
                { label: 'Médecins disponibles', val: activeDoctors + '',   color: 'var(--success-color)' },
                { label: 'Non assignés',         val: unassigned.length + '', color: 'var(--danger-color)' },
                { label: 'Alertes actives',      val: alertCount + '',      color: 'var(--warning-color)' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none' }}>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-light)' }}>{s.label}</span>
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: s.color }}>{s.val}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--text-dark)' }}>📊 Disponibilité médecins</h2>
              {doctors.slice(0, 5).map((d, i) => {
                const pct = d.available ? 40 : 90;
                const barColor = d.available ? 'var(--success-color)' : 'var(--danger-color)';
                return (
                  <div key={i} style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '5px' }}>
                      <span>{doctorFullName(d)}</span>
                      <span style={{ color: barColor, fontWeight: 600 }}>{d.available ? 'Libre' : 'Occupé'}</span>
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
            {[
              ...patients.slice(-3).reverse().map(p => ({
                icon: '👤',
                msg: `Patient enregistré : ${p.firstName} ${p.lastName}`,
                time: 'Récent',
                color: 'var(--primary-blue)',
              })),
              ...doctors.filter(d => !d.available).map(d => ({
                icon: '🔥',
                msg: `${doctorFullName(d)} actuellement occupé`,
                time: 'En cours',
                color: 'var(--warning-color)',
              })),
              { icon: '✅', msg: 'Système opérationnel', time: 'Maintenant', color: 'var(--success-color)' },
            ].slice(0, 8).map((log, i, arr) => (
              <div key={i} style={{ display: 'flex', gap: '16px', paddingBottom: '20px', position: 'relative' }}>
                {i < arr.length - 1 && (
                  <div style={{ position: 'absolute', left: '19px', top: '40px', bottom: 0, width: '2px', background: 'var(--border-color)' }} />
                )}
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-color)', border: '2px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0, zIndex: 1 }}>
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

    </div>
  );
}