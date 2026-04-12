import React, { useState, useEffect } from 'react';
import { getDoctors } from '../../services/doctorService';
import { bookAppointment } from '../../services/appointmentService';
import { useNavigate } from 'react-router-dom';

const BookAppointment = ({ showToast }) => {
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({ doctorName: '', datetime: '', patientName: 'Current User' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getDoctors().then(data => setDoctors(data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await bookAppointment(formData);
    if(showToast) showToast('Appointment requested successfully.');
    navigate('/');
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto' }}>
      <h1 style={{ marginBottom: '24px', textAlign: 'center' }}>Book an Appointment</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Specialist</label>
            <select className="form-select" value={formData.doctorName} onChange={e => setFormData({...formData, doctorName: e.target.value})} required>
              <option value="">-- Choose a Doctor --</option>
              {doctors.map(d => <option key={d.id} value={d.name}>{d.name} ({d.specialty})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Preferred Date & Time</label>
            <input type="datetime-local" className="form-input" value={formData.datetime} onChange={e => setFormData({...formData, datetime: e.target.value})} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '16px' }} disabled={loading}>
            {loading ? 'Booking...' : 'Confirm Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;
