import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaCalendarCheck,
  FaNotesMedical,
  FaSyncAlt,
  FaUserMd,
  FaStethoscope
} from 'react-icons/fa';
import { getAppointments } from '../../services/appointmentService';
import { getEmergencies } from '../../services/emergencyService';
import { getDoctorById, getChargeById } from '../../services/doctorService';

const panelStyle = {
  background: 'var(--white)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  boxShadow: 'var(--shadow-sm)'
};

const statCardStyle = {
  padding: '22px',
  borderRadius: '18px',
  color: 'white',
  minHeight: '130px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  boxShadow: 'var(--shadow-md)'
};

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { doctorId } = useParams();
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState(null);
  const [myEmergencies, setMyEmergencies] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [charge, setCharge] = useState(null);

  const loadDoctorData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const currentDoctor = doctorId ? await getDoctorById(doctorId) : null;
      const [emergencies, appointments, chargeData] = await Promise.all([
        getEmergencies(currentDoctor || user),
        getAppointments(),
        doctorId ? getChargeById(doctorId) : null
      ]);

      const filteredAppointments = appointments.filter(
        appt => appt.doctorName === (currentDoctor?.name || user.name)
      );

      setDoctor(currentDoctor);
      setMyEmergencies(emergencies);
      setMyAppointments(filteredAppointments);
      setCharge(chargeData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [doctorId, user]);

  useEffect(() => {
    loadDoctorData();
  }, [loadDoctorData]);

  const nextAppointment = useMemo(() => {
    if (myAppointments.length === 0) return null;

    return [...myAppointments]
      .filter(a => new Date(a.datetime).getTime() >= Date.now())
      .sort((a, b) => new Date(a.datetime) - new Date(b.datetime))[0] || null;
  }, [myAppointments]);

  return (
    <div className="section-padding" style={{ paddingTop: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '18px' }}>
        <div>
          <p style={{ letterSpacing: '0.18em', fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700 }}>
            ACCUEIL MEDECIN {doctor?.matricule ? `• ${doctor.matricule}` : ''}
          </p>
          <h1 style={{ fontSize: '2.1rem', lineHeight: 1.2 }}>
            {doctor ? doctor.name : user?.name || 'Dashboard'}
          </h1>
          <p style={{ color: 'var(--text-light)', marginTop: '6px' }}>
            {doctor?.specialty || doctor?.specialite || 'Profil médecin connecté'}
          </p>
        </div>
        <button className="btn btn-secondary" onClick={loadDoctorData} disabled={loading}>
          <FaSyncAlt style={{ marginRight: '8px' }} />
          Rafraichir
        </button>
      </div>

      <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: '18px' }}>
        <div style={{ ...statCardStyle, background: 'linear-gradient(135deg, #0ea5e9, #1d4ed8)' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '12px', display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.2)' }}>
            <FaUserMd />
          </div>
          <div>
            <p style={{ opacity: 0.88, fontSize: '0.9rem' }}>Specialite</p>
            <h3 style={{ color: 'white', fontSize: '1.6rem' }}>{doctor?.specialty || doctor?.specialite || 'Generaliste'}</h3>
          </div>
        </div>

        <div style={{ ...statCardStyle, background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '12px', display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.2)' }}>
            <FaNotesMedical />
          </div>
          <div>
            <p style={{ opacity: 0.88, fontSize: '0.9rem' }}>Urgences assignees</p>
            <h3 style={{ color: 'white', fontSize: '1.6rem' }}>{myEmergencies.length}</h3>
          </div>
        </div>

        <div style={{ ...statCardStyle, background: 'linear-gradient(135deg, #1d4ed8, #0891b2)' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '12px', display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.2)' }}>
            <FaCalendarCheck />
          </div>
          <div>
            <p style={{ opacity: 0.88, fontSize: '0.9rem' }}>Prochain rendez-vous</p>
            <h3 style={{ color: 'white', fontSize: '1.2rem' }}>
              {nextAppointment
                ? new Date(nextAppointment.datetime).toLocaleString()
                : 'Aucun rendez-vous'}
            </h3>
          </div>
        </div>

        <div style={{
          ...statCardStyle,
          background: charge?.niveauCharge === 'SURCHARGE'
            ? 'linear-gradient(135deg, #dc2626, #991b1b)'
            : charge?.niveauCharge === 'NORMAL'
            ? 'linear-gradient(135deg, #f59e0b, #d97706)'
            : 'linear-gradient(135deg, #10b981, #059669)'
        }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '12px', display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.2)' }}>
            <FaStethoscope />
          </div>
          <div>
            <p style={{ opacity: 0.88, fontSize: '0.9rem' }}>Charge du medecin</p>
            <h3 style={{ color: 'white', fontSize: '1.2rem' }}>
              {charge ? charge.niveauCharge : 'Calcul...'}
            </h3>
            <p style={{ opacity: 0.7, fontSize: '0.75rem', marginTop: '4px' }}>
              Score: {charge ? charge.scoreCharge : '-'}
            </p>
          </div>
        </div>
      </div>

      <div style={{ ...panelStyle, padding: '18px' }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: '2px' }}>Resume du jour</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: '14px' }}>
          Vue generale du dossier de {doctor?.name || user?.name || 'ce médecin'}.
        </p>

        <div style={{ display: 'grid', gap: '10px' }}>
          <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Urgences en cours</strong>
              <strong>{myEmergencies.filter(e => e.status === 'IN_PROGRESS').length}</strong>
            </div>
            <p style={{ color: 'var(--text-light)', margin: 0 }}>Patients actuellement pris en charge</p>
          </div>
          <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Urgences critiques</strong>
              <strong>{myEmergencies.filter(e => e.severity === 'Critical').length}</strong>
            </div>
            <p style={{ color: 'var(--text-light)', margin: 0 }}>Cas prioritaires a traiter rapidement</p>
          </div>
          <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Rendez-vous planifies</strong>
              <strong>{myAppointments.length}</strong>
            </div>
            <p style={{ color: 'var(--text-light)', margin: 0 }}>Planning du praticien</p>
          </div>

          {charge && (
            <>
              <div style={{ 
                background: charge.niveauCharge === 'SURCHARGE' 
                  ? '#fee2e2' 
                  : charge.niveauCharge === 'NORMAL' 
                  ? '#fef3c7' 
                  : '#d1fae5',
                borderRadius: '12px', 
                padding: '12px 14px',
                borderLeft: `4px solid ${
                  charge.niveauCharge === 'SURCHARGE' 
                    ? '#dc2626'
                    : charge.niveauCharge === 'NORMAL'
                    ? '#f59e0b'
                    : '#10b981'
                }`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <strong>Niveau de charge</strong>
                  <span style={{
                    background: charge.niveauCharge === 'SURCHARGE' 
                      ? '#dc2626' 
                      : charge.niveauCharge === 'NORMAL' 
                      ? '#f59e0b' 
                      : '#10b981',
                    color: 'white',
                    padding: '2px 12px',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold'
                  }}>
                    {charge.niveauCharge}
                  </span>
                </div>
                <p style={{ color: 'var(--text-light)', margin: 0, fontSize: '0.9rem' }}>
                  {charge.recommendation}
                </p>
                <p style={{ color: 'var(--text-light)', margin: '6px 0 0 0', fontSize: '0.8rem' }}>
                  Score: {charge.scoreCharge} | Urgences: {charge.totalUrgences} | En cours: {charge.urgencesEnCours}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
