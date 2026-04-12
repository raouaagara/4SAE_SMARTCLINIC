import React from 'react';
import Hero from '../components/Hero';
import Services from '../components/Services';
import DoctorCard from '../components/DoctorCard';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  const doctors = [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialty: 'Cardiology',
      rating: 4.9,
      reviews: 127,
      experience: 15,
      location: 'Main Medical Center'
    },
    {
      id: 2,
      name: 'Dr. Michael Chen',
      specialty: 'General Practice',
      rating: 4.8,
      reviews: 203,
      experience: 12,
      location: 'Downtown Clinic'
    },
    {
      id: 3,
      name: 'Dr. Emily Rodriguez',
      specialty: 'Pediatrics',
      rating: 5.0,
      reviews: 156,
      experience: 10,
      location: 'Children\'s Health Center'
    }
  ];

  const handleBookAppointment = (doctor) => {
    navigate('/appointments', { state: { selectedDoctor: doctor } });
  };

  return (
    <div>
      <Hero />
      <Services />
      
      <section className="doctors-section">
        <div className="services-container">
          <h2 className="section-title">Meet Our Doctors</h2>
          <div className="doctors-grid">
            {doctors.map(doctor => (
              <DoctorCard 
                key={doctor.id} 
                doctor={doctor}
                onBookAppointment={handleBookAppointment}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
