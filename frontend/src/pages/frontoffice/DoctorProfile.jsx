import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/Badge';
import { FaIdBadge, FaStethoscope, FaUserMd } from 'react-icons/fa';
import { getAppointments } from '../../services/appointmentService';
import { getEmergencies } from '../../services/emergencyService';
import { getDoctorById, getChargeById } from '../../services/doctorService';

const panelStyle = {
  background: 'var(--white)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  boxShadow: 'var(--shadow-sm)',
  padding: '20px'
};

const DoctorProfile = () => {
  const { user } = useAuth();
  const { doctorId } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [stats, setStats] = useState({
    emergencies: 0,
    critical: 0,
    appointments: 0
  });
  const [charge, setCharge] = useState(null);

  const load = useCallback(async () => {
    if (!user) return;
    const currentDoctor = doctorId ? await getDoctorById(doctorId) : null;
    const [emergencies, appointments, chargeData] = await Promise.all([
      getEmergencies(currentDoctor || user),
      getAppointments(),
      doctorId ? getChargeById(doctorId) : null
    ]);

    setDoctor(currentDoctor);
    setCharge(chargeData);

    setStats({
      emergencies: emergencies.length,
      critical: emergencies.filter(e => e.severity === 'Critical').length,
      appointments: appointments.filter(a => a.doctorName === (currentDoctor?.name || user.name)).length
    });
  }, [doctorId, user]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="section-padding" style={{ paddingTop: '28px' }}>
      <p style={{ letterSpacing: '0.18em', fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700 }}>
        ESPACE MEDECIN {doctor?.matricule ? `• ${doctor.matricule}` : ''}
      </p>
      <h1 style={{ fontSize: '2rem', marginBottom: '16px' }}>{doctor?.name || user?.name || 'Mon profil'}</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px' }}>
        <div style={panelStyle}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Informations du praticien</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', letterSpacing: '0.12em' }}>NOM COMPLET</p>
              <strong>{doctor?.name || user?.name || 'N/A'}</strong>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', letterSpacing: '0.12em' }}>ROLE</p>
              <strong>{user?.role || 'Doctor'}</strong>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', letterSpacing: '0.12em' }}>IDENTIFIANT</p>
              <strong>{doctor?.backendId || doctor?.id || user?.id || 'N/A'}</strong>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', letterSpacing: '0.12em' }}>SPECIALITE</p>
              <strong>{doctor?.specialty || doctor?.specialite || 'Generaliste'}</strong>
            </div>
          </div>
        </div>

        <div style={panelStyle}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Statut</h2>
          <div style={{ display: 'grid', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FaUserMd color="var(--primary-blue)" />
              <span>Compte actif</span>
              <Badge type="green" text="En ligne" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FaStethoscope color="var(--warning-color)" />
              <span>Urgences assignees</span>
              <strong>{stats.emergencies}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FaIdBadge color="var(--success-color)" />
              <span>Rendez-vous planifies</span>
              <strong>{stats.appointments}</strong>
            </div>
          </div>
        </div>
      </div>

      <div style={{ ...panelStyle, marginTop: '16px' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Resume de performance</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '14px' }}>
            <p style={{ color: 'var(--text-light)' }}>Urgences totales</p>
            <h3 style={{ fontSize: '1.8rem' }}>{stats.emergencies}</h3>
          </div>
          <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '14px' }}>
            <p style={{ color: 'var(--text-light)' }}>Cas critiques</p>
            <h3 style={{ fontSize: '1.8rem' }}>{stats.critical}</h3>
          </div>
          <div style={{ background: '#d1fae5', borderRadius: '12px', padding: '14px' }}>
            <p style={{ color: 'var(--text-light)' }}>Rendez-vous</p>
            <h3 style={{ fontSize: '1.8rem' }}>{stats.appointments}</h3>
          </div>
        </div>
      </div>

      {charge && (
        <div style={{ ...panelStyle, marginTop: '16px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Charge du medecin</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div style={{
              background: charge.niveauCharge === 'SURCHARGE' 
                ? '#fee2e2' 
                : charge.niveauCharge === 'NORMAL' 
                ? '#fef3c7' 
                : '#d1fae5',
              borderRadius: '12px',
              padding: '14px',
              borderLeft: `4px solid ${
                charge.niveauCharge === 'SURCHARGE' 
                  ? '#dc2626'
                  : charge.niveauCharge === 'NORMAL'
                  ? '#f59e0b'
                  : '#10b981'
              }`
            }}>
              <p style={{ color: 'var(--text-light)', margin: 0 }}>Niveau</p>
              <h3 style={{ fontSize: '1.8rem', margin: '4px 0 0 0' }}>{charge.niveauCharge}</h3>
            </div>
            <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '14px' }}>
              <p style={{ color: 'var(--text-light)' }}>Score de charge</p>
              <h3 style={{ fontSize: '1.8rem' }}>{charge.scoreCharge}</h3>
            </div>
            <div style={{ background: '#f3e8ff', borderRadius: '12px', padding: '14px' }}>
              <p style={{ color: 'var(--text-light)' }}>Urgences en cours</p>
              <h3 style={{ fontSize: '1.8rem' }}>{charge.urgencesEnCours}</h3>
            </div>
          </div>
          <p style={{ background: '#f8fafc', borderRadius: '12px', padding: '12px', marginTop: '12px', color: 'var(--text-dark)', margin: 0 }}>
            <strong>Recommendation:</strong> {charge.recommendation}
          </p>
        </div>
      )}
    </div>
  );
};

export default DoctorProfile;
