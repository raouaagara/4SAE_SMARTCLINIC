import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/Badge';
import { FaSyncAlt } from 'react-icons/fa';
import { getEmergencies } from '../../services/emergencyService';
import { getDoctorById } from '../../services/doctorService';

const DoctorEmergencies = () => {
  const { user } = useAuth();
  const { doctorId } = useParams();
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState(null);
  const [myEmergencies, setMyEmergencies] = useState([]);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const currentDoctor = doctorId ? await getDoctorById(doctorId) : null;
      const emergencies = await getEmergencies(currentDoctor || user);
      setDoctor(currentDoctor);
      setMyEmergencies(emergencies);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [doctorId, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="section-padding" style={{ paddingTop: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '10px' }}>
        <div>
          <p style={{ letterSpacing: '0.18em', fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700 }}>
            ESPACE MEDECIN {doctor?.matricule ? `• ${doctor.matricule}` : ''}
          </p>
          <h1 style={{ fontSize: '2rem' }}>{doctor?.name || user?.name || 'Mes urgences'}</h1>
        </div>
        <button className="btn btn-secondary" onClick={loadData}>
          <FaSyncAlt style={{ marginRight: '8px' }} /> Rafraichir
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Description</th>
                  <th>Gravite</th>
                  <th>Statut</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {myEmergencies.map(emg => (
                  <tr key={emg.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-light)' }}>#{emg.id}</td>
                    <td>{emg.patient}</td>
                    <td>{emg.description}</td>
                    <td><Badge type={emg.severity} /></td>
                    <td><Badge type={emg.status} /></td>
                    <td>{new Date(emg.date).toLocaleString()}</td>
                  </tr>
                ))}
                {myEmergencies.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '24px' }}>
                      Aucune urgence assignee pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorEmergencies;
