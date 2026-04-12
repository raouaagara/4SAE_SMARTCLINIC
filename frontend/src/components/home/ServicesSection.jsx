import React from 'react';
import { motion } from 'framer-motion';
import { FaAmbulance, FaHeartbeat, FaCalendarCheck, FaUserMd } from 'react-icons/fa';

const services = [
  { id: 1, title: 'Emergency Management', icon: <FaHeartbeat />, desc: 'Instant SOS dispatching and priority queuing for life-threatening situations.' },
  { id: 2, title: 'Doctor Consultation', icon: <FaUserMd />, desc: 'Schedule 1-on-1 virtual or in-person sessions with top health professionals.' },
  { id: 3, title: 'Appointment Booking', icon: <FaCalendarCheck />, desc: 'Easily find available slots that fit your busy schedule and set up reminders.' },
  { id: 4, title: 'Ambulance Services', icon: <FaAmbulance />, desc: 'Live geo-tracking to ensure help reaches you exactly when you need it.' }
];

const ServicesSection = () => {
  return (
    <section className="section-padding" id="services" style={{ backgroundColor: '#f8fafc' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="section-title">Our Services</h2>
        <p className="section-subtitle">A full spectrum of care delivered through a modern integrated ecosystem.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
        {services.map((service, index) => (
          <motion.div 
            key={service.id}
            className="hover-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="icon-wrapper">{service.icon}</div>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>{service.title}</h3>
            <p style={{ color: 'var(--text-light)', lineHeight: '1.6' }}>{service.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default ServicesSection;
