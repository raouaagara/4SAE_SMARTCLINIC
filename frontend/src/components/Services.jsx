import React from 'react';
import { 
  FaHeartbeat, 
  FaUserMd, 
  FaPills, 
  FaXRay, 
  FaSyringe, 
  FaAmbulance 
} from 'react-icons/fa';

const Services = () => {
  const services = [
    {
      icon: <FaUserMd />,
      title: 'General Consultation',
      description: 'Comprehensive health checkups and consultations with experienced physicians.'
    },
    {
      icon: <FaHeartbeat />,
      title: 'Cardiology',
      description: 'Advanced cardiac care and heart health monitoring services.'
    },
    {
      icon: <FaXRay />,
      title: 'Diagnostic Imaging',
      description: 'State-of-the-art X-ray, MRI, and CT scan facilities.'
    },
    {
      icon: <FaPills />,
      title: 'Pharmacy',
      description: 'On-site pharmacy with prescription and over-the-counter medications.'
    },
    {
      icon: <FaSyringe />,
      title: 'Vaccination',
      description: 'Complete vaccination services for all age groups.'
    },
    {
      icon: <FaAmbulance />,
      title: 'Emergency Care',
      description: '24/7 emergency medical services and ambulance support.'
    }
  ];

  return (
    <section className="services" id="services">
      <div className="services-container">
        <h2 className="section-title">Our Medical Services</h2>
        <div className="services-grid">
          {services.map((service, index) => (
            <div key={index} className="service-card fade-in">
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
