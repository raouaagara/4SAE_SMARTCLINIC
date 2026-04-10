// src/pages/DoctorDashboard.js
import React, { useState, useEffect } from 'react';
import { patientService, doctorService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [patients,      setPatients]      = useState([]);
  const [myDoctorInfo,  setMyDoctorInfo]  = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [notFound,      setNotFound]      = useState(false);

  useEffect(() => {
    Promise.all([patientService.getAll(), doctorService.getAll()])
      .then(([p, d]) => {
        setPatients(p.data);

        // 1. Cherche par email exact (le plus fiable)
        let me = d.data.find(doc =>
          doc.email?.toLowerCase() === user?.email?.toLowerCase()
        );

        // 2. Fallback : cherche par nom complet exact
        if (!me && user?.name) {
          me = d.data.find(doc =>
            `${doc.firstName} ${doc.lastName}`.toLowerCase() === user.name.toLowerCase()
          );
        }

        // 3. Fallback : cherche si le nom Keycloak contient prénom + nom du médecin
        if (!me && user?.name) {
          me = d.data.find(doc =>
            user.name.toLowerCase().includes(doc.firstName?.toLowerCase()) &&
            user.name.toLowerCase().includes(doc.lastName?.toLowerCase())
          );
        }

        if (me) {
          setMyDoctorInfo(me);
        } else {
          // ❌ Ne jamais utiliser d.data[0] comme fallback !
          setNotFound(true);
        }
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:16 }}>
      <div style={{ width:40, height:40, borderRadius:'50%', border:'3px solid var(--border)', borderTopColor:'var(--accent)', animation:'spin 1s linear infinite' }} />
      <p style={{ color:'var(--text-muted)', fontSize:14 }}>Chargement...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return <div className="page-error">❌ Erreur: {error}</div>;

  // ✅ Médecin connecté mais pas encore en DB → message clair
  if (notFound) return (
    <div style={{
      display:'flex', alignItems:'center', justifyContent:'center',
      height:'60vh', flexDirection:'column', gap:16, padding:32, textAlign:'center'
    }}>
      <div style={{ fontSize:56 }}>🩺</div>
      <h2 style={{ color:'var(--text)', fontSize:20, fontWeight:600 }}>
        Profil médecin introuvable
      </h2>
      <p style={{ color:'var(--text-muted)', fontSize:14, maxWidth:420, lineHeight:1.6 }}>
        Votre compte Keycloak est actif, mais votre profil médecin n'existe pas encore
        dans la base de données. Contactez un administrateur pour créer votre profil.
      </p>
      <div style={{
        background:'var(--accent-light)', border:'1px solid rgba(26,115,200,0.3)',
        borderRadius:12, padding:'14px 20px', fontSize:13, color:'var(--accent)'
      }}>
        <strong>Email connecté :</strong> {user?.email || user?.name}
      </div>
    </div>
  );

  const myPatients       = myDoctorInfo ? patients.filter(p => p.doctorId === myDoctorInfo.id) : [];
  const activePatients   = myPatients.filter(p => p.status === 'ACTIVE');
  const inactivePatients = myPatients.filter(p => p.status === 'INACTIVE');

  const monthlyData = [
    { mois:'Oct', patients: Math.max(0, myPatients.length - 4) },
    { mois:'Nov', patients: Math.max(0, myPatients.length - 3) },
    { mois:'Déc', patients: Math.max(0, myPatients.length - 2) },
    { mois:'Jan', patients: Math.max(0, myPatients.length - 1) },
    { mois:'Fév', patients: myPatients.length },
    { mois:'Mar', patients: myPatients.length },
  ];

  const tooltipStyle = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, color:'var(--text)', fontSize:13 };

  return (
    <div className="dashboard-page">

      {/* HEADER */}
      <div className="page-header" style={{ alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div className="doctor-avatar-big">
            {myDoctorInfo ? `${myDoctorInfo.firstName[0]}${myDoctorInfo.lastName[0]}` : user?.name?.[0]}
          </div>
          <div>
            <h1>Bonjour, Dr. {myDoctorInfo?.firstName} {myDoctorInfo?.lastName || user?.name}</h1>
            <p>{myDoctorInfo?.speciality ? `Spécialité : ${myDoctorInfo.speciality}` : 'Votre tableau de bord médecin'}</p>
          </div>
        </div>
        <span className={`status-badge status-${myDoctorInfo?.status?.toLowerCase() || 'active'}`}>
          ● {myDoctorInfo?.status || 'ACTIVE'}
        </span>
      </div>

      {/* KPIs */}
      <div className="stats-grid">
        {[
          { cls:'accent-teal',  icon:'👥', num:myPatients.length,        label:'Mes patients',    sub:'total assignés' },
          { cls:'accent-green', icon:'✅', num:activePatients.length,    label:'Patients actifs', sub:'en suivi actif' },
          { cls:'accent-amber', icon:'⏸️', num:inactivePatients.length,  label:'Inactifs',        sub:'à relancer' },
          { cls:'accent-blue',  icon:'📞', num:myDoctorInfo?.phone||'—', label:'Mon téléphone',   sub:myDoctorInfo?.email||'—' },
        ].map((k, i) => (
          <div key={i} className={`stat-card ${k.cls}`}>
            <div className="stat-icon">{k.icon}</div>
            <div>
              <div className="stat-number">{k.num}</div>
              <div className="stat-label">{k.label}</div>
              <div className="stat-sub">{k.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">

        {/* Évolution patients */}
        <div className="chart-card">
          <h3>Évolution de mes patients</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="mois" tick={{ fontSize:11, fill:'var(--text-sub)' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize:11, fill:'var(--text-sub)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ stroke:'var(--accent-light)' }} />
              <Line type="monotone" dataKey="patients" stroke="var(--teal)" strokeWidth={2} dot={{ fill:'var(--teal)', r:4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Mes patients récents */}
        <div className="chart-card">
          <h3>Mes patients récents</h3>
          {myPatients.length === 0 ? (
            <div className="empty-state"><span>🔍</span><p>Aucun patient assigné pour le moment.</p></div>
          ) : (
            <div className="recent-list">
              {myPatients.slice(0, 8).map(p => (
                <div key={p.id} className="recent-item">
                  <div className="recent-avatar" style={{ background:'var(--accent-light)', color:'var(--accent)' }}>
                    {p.firstName[0]}{p.lastName[0]}
                  </div>
                  <div className="recent-info">
                    <div className="recent-name">{p.firstName} {p.lastName}</div>
                    <div className="recent-sub">CIN: {p.cin} · {p.phone || 'N/A'}</div>
                  </div>
                  <span className={`badge badge-${p.status.toLowerCase()}`}>{p.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mon profil */}
        {myDoctorInfo && (
          <div className="chart-card">
            <h3>Mon profil</h3>
            <div className="profile-grid">
              {[
                { label:'Nom complet',   val:`Dr. ${myDoctorInfo.firstName} ${myDoctorInfo.lastName}` },
                { label:'Spécialité',    val:myDoctorInfo.speciality },
                { label:'Email',         val:myDoctorInfo.email },
                { label:'Téléphone',     val:myDoctorInfo.phone || '—' },
                { label:'Total patients',val:myDoctorInfo.patientCount },
              ].map((r, i) => (
                <div key={i} className="profile-row">
                  <span className="profile-key">{r.label}</span>
                  <span className="profile-val">{r.val}</span>
                </div>
              ))}
              <div className="profile-row">
                <span className="profile-key">Statut</span>
                <span className={`badge badge-${myDoctorInfo.status.toLowerCase()}`}>{myDoctorInfo.status}</span>
              </div>
            </div>
          </div>
        )}

        {/* Bar chart patients par statut */}
        <div className="chart-card">
          <h3>Mes patients par statut</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[
              { name:'Actifs',   value: activePatients.length },
              { name:'Inactifs', value: inactivePatients.length },
              { name:'Archivés', value: myPatients.filter(p=>p.status==='ARCHIVED').length },
            ]} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize:12, fill:'var(--text-sub)' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize:11, fill:'var(--text-sub)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill:'var(--accent-light)' }} />
              <Bar dataKey="value" fill="var(--accent)" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}