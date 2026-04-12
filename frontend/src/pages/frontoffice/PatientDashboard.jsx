import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import StatsCard from '../../components/StatsCard';
import Badge from '../../components/Badge';
import Modal from '../../components/Modal';
import { FaHeartbeat, FaCalendarCheck, FaEye } from 'react-icons/fa';
import { getEmergencies } from '../../services/emergencyService';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [myEmergencies, setMyEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState({ open: false, data: null });

  useEffect(() => {
    const fetchPersonalData = async () => {
      if(user) {
        setLoading(true);
        try {
          const emgs = await getEmergencies(user);
          setMyEmergencies(emgs);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchPersonalData();
  }, [user]);

  return (
    <div className="section-padding" style={{ paddingTop: '40px' }}>
      <h1 className="section-title" style={{ textAlign: 'left', fontSize: '2.2rem' }}>Hello, {user?.name || 'Patient'}!</h1>
      <p style={{ color: 'var(--text-light)', marginBottom: '32px' }}>Welcome to your personal health portal.</p>
      
      <div className="stats-grid">
        <StatsCard title="Upcoming Appointments" value="0" icon={<FaCalendarCheck />} color="var(--primary-blue)" />
        <StatsCard title="Past Emergencies" value={myEmergencies.length} icon={<FaHeartbeat />} color="var(--danger-color)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 3fr)', gap: '24px', marginTop: '32px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Link to="/book-appointment" className="btn btn-primary" style={{ textDecoration: 'none', justifyContent: 'center' }}>
              Book an Appointment
            </Link>
            <Link to="/declare-emergency" className="btn btn-danger" style={{ textDecoration: 'none', justifyContent: 'center' }}>
              Declare Emergency
            </Link>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>My Emergencies</h2>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}><div className="spinner"></div></div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Description</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myEmergencies.map(emg => (
                    <tr key={emg.id}>
                      <td style={{ color: 'var(--text-light)', fontWeight: 500 }}>#{emg.id}</td>
                      <td>{emg.description.substring(0, 30)}...</td>
                      <td><Badge type={emg.severity} /></td>
                      <td><Badge type={emg.status} /></td>
                      <td>{new Date(emg.date).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => setViewModal({ open: true, data: emg })}
                          >
                            <FaEye style={{ marginRight: '4px' }}/> View Hub
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {myEmergencies.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '20px' }}>You have not declared any emergencies.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* View Modal */}
      <Modal title="Emergency Status Details" isOpen={viewModal.open} onClose={() => setViewModal({ open: false, data: null })}>
        {viewModal.data && (
          <div>
            <div style={{ padding: '16px', background: 'var(--secondary-blue)', borderRadius: '8px', marginBottom: '24px' }}>
              <p style={{ margin: 0, fontWeight: 500, color: 'var(--primary-blue)' }}>
                Your emergency request is currently under <Badge type={viewModal.data.status} /> state.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div><strong>Ticket ID:</strong> <p style={{ color: 'var(--text-light)' }}>{viewModal.data.id}</p></div>
              <div><strong>Severity Flag:</strong> <p><Badge type={viewModal.data.severity} /></p></div>
              <div><strong>Location:</strong> <p style={{ color: 'var(--text-light)' }}>{viewModal.data.location}</p></div>
              <div><strong>Assigned Doctor:</strong> <p style={{ color: 'var(--text-light)' }}>{viewModal.data.doctor || 'Awaiting assignment...'}</p></div>
              <div><strong>Reported At:</strong> <p style={{ color: 'var(--text-light)' }}>{new Date(viewModal.data.date).toLocaleString()}</p></div>
            </div>
            <div>
              <strong>Original Description:</strong>
              <p style={{ background: 'var(--background-gray)', padding: '12px', borderRadius: '8px', marginTop: '8px', color: 'var(--text-dark)' }}>{viewModal.data.description}</p>
            </div>
            {viewModal.data.notes && (
              <div style={{ marginTop: '16px' }}>
                <strong>Updates from your Doctor:</strong>
                <p style={{ background: 'var(--success-bg)', padding: '12px', borderRadius: '8px', marginTop: '8px', color: 'var(--success-color)' }}>{viewModal.data.notes}</p>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button className="btn btn-secondary" onClick={() => setViewModal({ open: false, data: null })}>Close window</button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default PatientDashboard;
