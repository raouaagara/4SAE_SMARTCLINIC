import React, { useEffect, useState } from 'react';
import { getAppointmentsByPatient, deleteAppointment } from '../../services/appointmentService';
import { getUsers } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/Badge';
import { FaCalendar, FaTrash, FaClock, FaUser } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const MyAppointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchAppointments();
  }, [user, navigate]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const [appts, userList] = await Promise.all([
        getAppointmentsByPatient(user.id),
        getUsers()
      ]);
      
      const doctorMap = {};
      userList.filter(u => u.role === 'Doctor').forEach(d => {
        doctorMap[d.id] = d;
      });
      
      setDoctors(doctorMap);
      setAppointments(appts.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate)));
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    }
    setLoading(false);
  };

  const handleCancel = async (id) => {
    if (window.confirm('Cancel this appointment?')) {
      try {
        await deleteAppointment(id);
        fetchAppointments();
        alert('Appointment cancelled successfully!');
      } catch (err) {
        alert('Cancel failed: ' + err.message);
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      PENDING: { type: 'yellow', text: 'Pending' },
      CONFIRMED: { type: 'green', text: 'Confirmed' },
      CANCELLED: { type: 'red', text: 'Cancelled' },
      COMPLETED: { type: 'blue', text: 'Completed' }
    };
    return statusMap[status] || { type: 'gray', text: status };
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1><FaCalendar style={{ marginRight: '10px' }} />My Appointments</h1>
        <button className="btn btn-primary" onClick={() => navigate('/book-appointment')}>
          Book New Appointment
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '60px', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        </div>
      ) : appointments.length === 0 ? (
        <div className="card" style={{ padding: '60px', textAlign: 'center' }}>
          <FaCalendar style={{ fontSize: '48px', color: 'var(--text-secondary)', marginBottom: '20px' }} />
          <h2 style={{ color: 'var(--text-secondary)', marginBottom: '10px' }}>No Appointments Yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>Book your first appointment with a doctor</p>
          <button className="btn btn-primary" onClick={() => navigate('/book-appointment')}>
            Book Appointment
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {appointments.map(apt => (
            <div key={apt.id} className="card" style={{ 
              padding: '24px',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <FaUser style={{ color: 'var(--primary)' }} />
                    <h3 style={{ margin: 0 }}>{doctors[apt.doctorId]?.name || 'Unknown Doctor'}</h3>
                    <Badge {...getStatusBadge(apt.status)} />
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)' }}>
                    <FaClock />
                    <span>{new Date(apt.appointmentDate).toLocaleString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</span>
                  </div>
                  
                  {apt.notes && (
                    <div style={{ 
                      marginTop: '12px', 
                      padding: '12px', 
                      background: 'var(--bg-secondary)', 
                      borderRadius: '6px',
                      fontSize: '0.9rem'
                    }}>
                      <strong>Notes:</strong> {apt.notes}
                    </div>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  {apt.status === 'PENDING' && (
                    <button 
                      className="btn btn-danger" 
                      onClick={() => handleCancel(apt.id)}
                      style={{ padding: '8px 16px' }}
                    >
                      <FaTrash style={{ marginRight: '6px' }} />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
