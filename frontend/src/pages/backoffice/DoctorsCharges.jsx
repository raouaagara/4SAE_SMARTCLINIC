import React, { useEffect, useState } from 'react';
import { FaSync, FaStethoscope, FaCheckCircle, FaExclamationCircle, FaTimesCircle } from 'react-icons/fa';
import { getAllCharges } from '../../services/doctorService';

const DoctorsCharges = () => {
  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCharges = async () => {
    setLoading(true);
    try {
      const data = await getAllCharges();
      setCharges(data);
    } catch (error) {
      console.error('Error loading charges:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCharges();
  }, []);

  const getChargeColor = (niveau) => {
    switch (niveau) {
      case 'DISPONIBLE':
        return { bg: '#d1fae5', border: '#10b981', text: '#065f46', badge: '#10b981' };
      case 'NORMAL':
        return { bg: '#fef3c7', border: '#f59e0b', text: '#78350f', badge: '#f59e0b' };
      case 'SURCHARGE':
        return { bg: '#fee2e2', border: '#dc2626', text: '#7f1d1d', badge: '#dc2626' };
      default:
        return { bg: '#f3f4f6', border: '#9ca3af', text: '#374151', badge: '#9ca3af' };
    }
  };

  const getChargeIcon = (niveau) => {
    switch (niveau) {
      case 'DISPONIBLE':
        return <FaCheckCircle style={{ color: '#10b981' }} />;
      case 'NORMAL':
        return <FaExclamationCircle style={{ color: '#f59e0b' }} />;
      case 'SURCHARGE':
        return <FaTimesCircle style={{ color: '#dc2626' }} />;
      default:
        return <FaStethoscope />;
    }
  };

  const stats = {
    total: charges.length,
    disponible: charges.filter(c => c.niveauCharge === 'DISPONIBLE').length,
    normal: charges.filter(c => c.niveauCharge === 'NORMAL').length,
    surcharge: charges.filter(c => c.niveauCharge === 'SURCHARGE').length
  };

  return (
    <div className="section-padding" style={{ paddingTop: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Charge des Médecins</h1>
          <p style={{ color: 'var(--text-light)' }}>Vue d'ensemble de la charge clinique de tous les médecins</p>
        </div>
        <button className="btn btn-secondary" onClick={loadCharges} disabled={loading}>
          <FaSync style={{ marginRight: '8px' }} />
          Actualiser
        </button>
      </div>

      {/* Statistiques */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '16px', borderLeft: '4px solid #0ea5e9' }}>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Total Médecins</p>
          <h3 style={{ fontSize: '2rem', margin: '8px 0 0 0' }}>{stats.total}</h3>
        </div>
        <div style={{ background: '#d1fae5', borderRadius: '12px', padding: '16px', borderLeft: '4px solid #10b981' }}>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Disponibles</p>
          <h3 style={{ fontSize: '2rem', margin: '8px 0 0 0', color: '#10b981' }}>{stats.disponible}</h3>
        </div>
        <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '16px', borderLeft: '4px solid #f59e0b' }}>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Charge Normale</p>
          <h3 style={{ fontSize: '2rem', margin: '8px 0 0 0', color: '#f59e0b' }}>{stats.normal}</h3>
        </div>
        <div style={{ background: '#fee2e2', borderRadius: '12px', padding: '16px', borderLeft: '4px solid #dc2626' }}>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Surchargés</p>
          <h3 style={{ fontSize: '2rem', margin: '8px 0 0 0', color: '#dc2626' }}>{stats.surcharge}</h3>
        </div>
      </div>

      {/* Tableau des charges */}
      <div style={{ background: 'white', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: 'var(--text-light)', fontSize: '0.85rem' }}>MEDECIN</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: 'var(--text-light)', fontSize: '0.85rem' }}>SPECIALITE</th>
                <th style={{ padding: '16px', textAlign: 'center', fontWeight: 600, color: 'var(--text-light)', fontSize: '0.85rem' }}>URGENCES</th>
                <th style={{ padding: '16px', textAlign: 'center', fontWeight: 600, color: 'var(--text-light)', fontSize: '0.85rem' }}>EN COURS</th>
                <th style={{ padding: '16px', textAlign: 'center', fontWeight: 600, color: 'var(--text-light)', fontSize: '0.85rem' }}>SCORE</th>
                <th style={{ padding: '16px', textAlign: 'center', fontWeight: 600, color: 'var(--text-light)', fontSize: '0.85rem' }}>NIVEAU</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center' }}>
                    <div className="spinner"></div>
                  </td>
                </tr>
              ) : charges.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
                    Aucun médecin trouvé
                  </td>
                </tr>
              ) : (
                charges.map((charge, idx) => {
                  const colors = getChargeColor(charge.niveauCharge);
                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', hoverBackground: '#f8fafc' }}>
                      <td style={{ padding: '16px', color: 'var(--text-dark)', fontWeight: 500 }}>
                        <div>
                          <strong>{charge.prenom} {charge.nom}</strong>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', margin: '4px 0 0 0' }}>ID: {charge.medecinId}</p>
                        </div>
                      </td>
                      <td style={{ padding: '16px', color: 'var(--text-dark)' }}>
                        {charge.specialite}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center', fontWeight: 500, color: 'var(--text-dark)' }}>
                        {charge.totalUrgences}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center', fontWeight: 500, color: 'var(--text-dark)' }}>
                        {charge.urgencesEnCours}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center', fontWeight: 600, color: 'var(--text-dark)' }}>
                        {charge.scoreCharge}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: colors.bg,
                          color: colors.text,
                          padding: '6px 16px',
                          borderRadius: '20px',
                          border: `1px solid ${colors.border}`,
                          fontSize: '0.85rem',
                          fontWeight: 600
                        }}>
                          {getChargeIcon(charge.niveauCharge)}
                          {charge.niveauCharge}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Détails des recommandations */}
      {charges.length > 0 && (
        <div style={{ marginTop: '24px', background: 'white', borderRadius: '12px', padding: '20px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Recommandations par médecin</h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            {charges.map((charge, idx) => (
              <div
                key={idx}
                style={{
                  background: getChargeColor(charge.niveauCharge).bg,
                  border: `1px solid ${getChargeColor(charge.niveauCharge).border}`,
                  borderRadius: '8px',
                  padding: '12px 16px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  {getChargeIcon(charge.niveauCharge)}
                  <strong>{charge.prenom} {charge.nom}</strong>
                </div>
                <p style={{ margin: 0, color: 'var(--text-dark)', fontSize: '0.9rem' }}>
                  {charge.recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorsCharges;
