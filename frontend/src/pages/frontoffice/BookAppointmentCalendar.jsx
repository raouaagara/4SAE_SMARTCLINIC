import React, { useState, useEffect } from 'react';
import { getUsers } from '../../services/authService';
import { createAppointment, getDoctorAppointmentsByRange } from '../../services/appointmentService';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaCalendar, FaClock } from 'react-icons/fa';

const BookAppointmentCalendar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [successMessage, setSuccessMessage] = useState(false);

  useEffect(() => {
    if (!user) {
      alert('Please login to book an appointment');
      navigate('/login');
      return;
    }
    fetchDoctors();
  }, [user, navigate]);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchBookedSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchDoctors = async () => {
    try {
      const users = await getUsers();
      setDoctors(users.filter(u => u.role === 'Doctor'));
    } catch (err) {
      console.error('Failed to fetch doctors:', err);
    }
  };

  const fetchBookedSlots = async () => {
    try {
      const start = new Date(selectedDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(selectedDate);
      end.setHours(23, 59, 59, 999);
      
      const appointments = await getDoctorAppointmentsByRange(
        selectedDoctor,
        start.toISOString(),
        end.toISOString()
      );
      
      setBookedSlots(appointments.map(a => new Date(a.appointmentDate).getHours()));
    } catch (err) {
      console.error('Failed to fetch booked slots:', err);
      setBookedSlots([]);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      alert('Please login to book an appointment');
      navigate('/login');
      return;
    }

    if (!selectedDoctor || !selectedDate || !selectedTime) {
      alert('Please select doctor, date and time');
      return;
    }

    setLoading(true);
    try {
      const appointmentDate = new Date(selectedDate);
      appointmentDate.setHours(selectedTime, 0, 0, 0);

      await createAppointment({
        patientId: user.id,
        doctorId: selectedDoctor,
        appointmentDate: appointmentDate.toISOString(),
        notes: notes
      });

      setSuccessMessage(true);
      setTimeout(() => {
        setSuccessMessage(false);
        navigate('/my-appointments');
      }, 2000);
      
      setSelectedDate(null);
      setSelectedTime(null);
      setNotes('');
      if (selectedDoctor && selectedDate) {
        fetchBookedSlots();
      }
    } catch (err) {
      alert('Booking failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    setCurrentMonth(newMonth);
  };

  const handleNextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    setCurrentMonth(newMonth);
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const timeSlots = [9, 10, 11, 12, 14, 15, 16, 17];

  const isDatePast = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  if (!user) {
    return null;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
      {successMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#10b981',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease-out'
        }}>
          ✓ Appointment booked successfully! Redirecting...
        </div>
      )}
      
      <h1 style={{ marginBottom: '30px' }}>Book Appointment</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Select Doctor</h2>
          {doctors.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No doctors available
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {doctors.map(doc => (
                <div
                  key={doc.id}
                  onClick={() => {
                    setSelectedDoctor(doc.id);
                    setSelectedDate(null);
                    setSelectedTime(null);
                  }}
                  style={{
                    padding: '15px',
                    border: selectedDoctor === doc.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: selectedDoctor === doc.id ? 'var(--primary-bg)' : 'transparent',
                    transition: 'all 0.2s',
                    transform: selectedDoctor === doc.id ? 'scale(1.02)' : 'scale(1)'
                  }}
                  onMouseEnter={e => {
                    if (selectedDoctor !== doc.id) {
                      e.currentTarget.style.background = 'var(--bg-secondary)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (selectedDoctor !== doc.id) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <div style={{ fontWeight: 500, fontSize: '1.1rem' }}>{doc.name}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{doc.email}</div>
                  {selectedDoctor === doc.id && (
                    <div style={{ marginTop: '8px', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 500 }}>
                      ✓ Selected
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button className="btn btn-secondary" onClick={handlePrevMonth}>
              ←
            </button>
            <h2>
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button className="btn btn-secondary" onClick={handleNextMonth}>
              →
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', textAlign: 'center' }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} style={{ fontWeight: 500, padding: '10px', fontSize: '0.85rem' }}>{day}</div>
            ))}
            {getDaysInMonth(currentMonth).map((date, idx) => {
              const isSelected = selectedDate && date && selectedDate.toDateString() === date.toDateString();
              const isPast = date && isDatePast(date);
              const canSelect = date && !isPast && selectedDoctor;
              
              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (canSelect) {
                      setSelectedDate(date);
                      setSelectedTime(null);
                    }
                  }}
                  style={{
                    padding: '15px 10px',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                    borderRadius: '8px',
                    cursor: canSelect ? 'pointer' : 'not-allowed',
                    background: isSelected ? 'var(--primary)' : date ? 'transparent' : 'var(--bg-secondary)',
                    color: isSelected ? 'white' : isPast ? 'var(--text-secondary)' : 'inherit',
                    opacity: isPast ? 0.3 : 1,
                    transition: 'all 0.2s',
                    userSelect: 'none',
                    fontWeight: isSelected ? 600 : 400,
                    transform: isSelected ? 'scale(1.05)' : 'scale(1)'
                  }}
                  onMouseEnter={e => {
                    if (canSelect && !isSelected) {
                      e.currentTarget.style.background = 'var(--bg-secondary)';
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (canSelect && !isSelected) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.transform = 'scale(1)';
                    }
                  }}
                >
                  {date ? date.getDate() : ''}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedDate && (
        <div className="card" style={{ marginTop: '30px' }}>
          <h2 style={{ marginBottom: '20px' }}>
            <FaClock style={{ marginRight: '10px' }} />
            Select Time - {selectedDate.toLocaleDateString()}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
            {timeSlots.map(hour => {
              const isBooked = bookedSlots.includes(hour);
              const isSelected = selectedTime === hour;
              return (
                <button
                  key={hour}
                  onClick={() => !isBooked && setSelectedTime(hour)}
                  disabled={isBooked}
                  className="btn"
                  style={{
                    background: isBooked ? '#ef4444' : isSelected ? 'var(--primary)' : '#10b981',
                    color: 'white',
                    cursor: isBooked ? 'not-allowed' : 'pointer',
                    opacity: isBooked ? 0.5 : 1,
                    transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    transition: 'all 0.2s',
                    fontWeight: isSelected ? 600 : 400,
                    fontSize: isSelected ? '1.05rem' : '1rem'
                  }}
                  onMouseEnter={e => {
                    if (!isBooked && !isSelected) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isBooked && !isSelected) {
                      e.currentTarget.style.transform = 'scale(1)';
                    }
                  }}
                >
                  {hour}:00 {isBooked ? '✗' : isSelected ? '✓' : ''}
                </button>
              );
            })}
          </div>

          {selectedTime && (
            <div style={{ marginTop: '30px' }}>
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Any specific concerns or notes..."
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={handleBooking}
                disabled={loading}
                style={{ 
                  width: '100%', 
                  marginTop: '10px',
                  padding: '16px',
                  fontSize: '1.1rem',
                  fontWeight: 600
                }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    <div className="spinner" style={{ width: '20px', height: '20px' }}></div>
                    Booking...
                  </span>
                ) : '✓ Confirm Appointment'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookAppointmentCalendar;
