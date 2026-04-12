import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarCheck, FaStethoscope } from 'react-icons/fa';

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="hero fade-in">
      <div className="hero-container">
        <h1>Your Health, Our Priority</h1>
        <p>
          Book appointments with top healthcare professionals quickly and easily. 
          Quality medical care is just a click away.
        </p>
        <div className="hero-actions">
          <button 
            className="btn-primary"
            onClick={() => navigate('/appointments')}
          >
            <FaCalendarCheck />
            Book Appointment
          </button>
          <button 
            className="btn-secondary"
            onClick={() => document.getElementById('services').scrollIntoView({ behavior: 'smooth' })}
          >
            <FaStethoscope />
            Our Services
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
