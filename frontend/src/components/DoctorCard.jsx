import React from 'react';
import { FaUserMd, FaStar, FaClock, FaMapMarkerAlt } from 'react-icons/fa';

const DoctorCard = ({ doctor, onBookAppointment }) => {
  return (
    <div className="doctor-card fade-in">
      <div className="doctor-image">
        <FaUserMd />
      </div>
      <div className="doctor-info">
        <h3 className="doctor-name">{doctor.name}</h3>
        <p className="doctor-specialty">{doctor.specialty}</p>
        
        <div className="doctor-details">
          <div className="doctor-detail">
            <FaStar style={{ color: '#FFD700' }} />
            <span>{doctor.rating} ({doctor.reviews} reviews)</span>
          </div>
          <div className="doctor-detail">
            <FaClock />
            <span>{doctor.experience} years experience</span>
          </div>
          <div className="doctor-detail">
            <FaMapMarkerAlt />
            <span>{doctor.location}</span>
          </div>
        </div>

        <button 
          className="btn-primary" 
          style={{ width: '100%', marginTop: '1rem' }}
          onClick={() => onBookAppointment(doctor)}
        >
          Book Appointment
        </button>
      </div>
    </div>
  );
};

export default DoctorCard;
