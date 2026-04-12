import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/Badge';
import { FaCalendarCheck } from 'react-icons/fa';
import { getAppointments } from '../../services/appointmentService';
import { getDoctorById } from '../../services/doctorService';

const mapAppointmentStatusToBadgeType = (status) => {
  if (status === 'Confirmed') return 'green';
  if (status === 'Pending') return 'orange';
  return status;
};

const DoctorAppointments = () => {
  const { user } = useAuth();
  const { doctorId } = useParams();
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const currentDoctor = doctorId ? await getDoctorById(doctorId) : null;
      const allAppointments = await getAppointments();
      setDoctor(currentDoctor);
      setAppointments(allAppointments.filter(a => a.doctorName === (currentDoctor?.name || user.name)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [doctorId, user]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="section-padding" style={{ paddingTop: '28px' }}>
      <p style={{ letterSpacing: '0.18em', fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700 }}>
        ESPACE MEDECIN {doctor?.matricule ? `• ${doctor.matricule}` : ''}
      </p>
      <h1 style={{ fontSize: '2rem', marginBottom: '16px' }}>{doctor?.name || user?.name || 'Mes rendez-vous'}</h1>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <FaCalendarCheck color="var(--primary-blue)" />
          <strong>Planning du medecin</strong>
        </div>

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
                  <th>Date</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(appt => (
                  <tr key={appt.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-light)' }}>#{appt.id}</td>
                    <td>{appt.patientName}</td>
                    <td>{new Date(appt.datetime).toLocaleString()}</td>
                    <td>
                      <Badge type={mapAppointmentStatusToBadgeType(appt.status)} text={appt.status} />
                    </td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '24px' }}>
                      Aucun rendez-vous trouve pour ce medecin.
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

export default DoctorAppointments;
