import React, { useState } from 'react';
import { FaCalendarAlt, FaClock, FaUserMd, FaNotesMedical } from 'react-icons/fa';

const AppointmentBooking = ({ selectedDoctor }) => {
  const [formData, setFormData] = useState({
    patientName: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    doctor: selectedDoctor?.name || '',
    specialty: selectedDoctor?.specialty || '',
    reason: '',
    notes: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Appointment booked:', formData);
    alert('Appointment request submitted successfully! We will confirm shortly.');
  };

  return (
    <div className="appointment-container fade-in">
      <h2 className="section-title">Book Your Appointment</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="patientName">Full Name *</label>
          <input
            type="text"
            id="patientName"
            name="patientName"
            className="form-control"
            value={formData.patientName}
            onChange={handleChange}
            required
            placeholder="Enter your full name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address *</label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="your.email@example.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            className="form-control"
            value={formData.phone}
            onChange={handleChange}
            required
            placeholder="+1 (555) 000-0000"
          />
        </div>

        <div className="form-group">
          <label htmlFor="specialty">
            <FaUserMd style={{ marginRight: '0.5rem' }} />
            Medical Specialty *
          </label>
          <select
            id="specialty"
            name="specialty"
            className="form-control"
            value={formData.specialty}
            onChange={handleChange}
            required
          >
            <option value="">Select a specialty</option>
            <option value="General Practice">General Practice</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Dermatology">Dermatology</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Neurology">Neurology</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="doctor">Preferred Doctor</label>
          <input
            type="text"
            id="doctor"
            name="doctor"
            className="form-control"
            value={formData.doctor}
            onChange={handleChange}
            placeholder="Any available doctor"
          />
        </div>

        <div className="form-group">
          <label htmlFor="date">
            <FaCalendarAlt style={{ marginRight: '0.5rem' }} />
            Preferred Date *
          </label>
          <input
            type="date"
            id="date"
            name="date"
            className="form-control"
            value={formData.date}
            onChange={handleChange}
            required
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div className="form-group">
          <label htmlFor="time">
            <FaClock style={{ marginRight: '0.5rem' }} />
            Preferred Time *
          </label>
          <select
            id="time"
            name="time"
            className="form-control"
            value={formData.time}
            onChange={handleChange}
            required
          >
            <option value="">Select a time</option>
            <option value="09:00">09:00 AM</option>
            <option value="10:00">10:00 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="14:00">02:00 PM</option>
            <option value="15:00">03:00 PM</option>
            <option value="16:00">04:00 PM</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="reason">
            <FaNotesMedical style={{ marginRight: '0.5rem' }} />
            Reason for Visit *
          </label>
          <input
            type="text"
            id="reason"
            name="reason"
            className="form-control"
            value={formData.reason}
            onChange={handleChange}
            required
            placeholder="Brief description of your concern"
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Additional Notes</label>
          <textarea
            id="notes"
            name="notes"
            className="form-control"
            value={formData.notes}
            onChange={handleChange}
            rows="4"
            placeholder="Any additional information you'd like to share"
          />
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
          <FaCalendarAlt style={{ marginRight: '0.5rem' }} />
          Submit Appointment Request
        </button>
      </form>
    </div>
  );
};

export default AppointmentBooking;
