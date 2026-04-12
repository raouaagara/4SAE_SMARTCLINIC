import React from 'react';
import { motion } from 'framer-motion';
import { FaShieldAlt, FaRocket, FaHandsHelping, FaMagic } from 'react-icons/fa';

const WhyChooseUsSection = () => {
  return (
    <section className="section-padding" id="whyus" style={{ backgroundColor: '#fff' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="section-title">Why Choose Us?</h2>
        <p className="section-subtitle">We go beyond traditional care to provide you an uninterrupted network of medical safety.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px' }}>
        <motion.div 
          className="hover-card"
          whileHover={{ y: -5 }}
        >
          <FaRocket style={{ fontSize: '2rem', color: 'var(--primary-blue)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '12px' }}>Fast Response</h3>
          <p style={{ color: 'var(--text-light)' }}>Our alert nodes minimize delays, sending help rapidly.</p>
        </motion.div>

        <motion.div 
          className="hover-card"
          whileHover={{ y: -5 }}
        >
          <FaShieldAlt style={{ fontSize: '2rem', color: 'var(--primary-blue)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '12px' }}>Secure Data</h3>
          <p style={{ color: 'var(--text-light)' }}>End-to-end encryption ensures your medical history stays private.</p>
        </motion.div>

        <motion.div 
          className="hover-card"
          whileHover={{ y: -5 }}
        >
          <FaMagic style={{ fontSize: '2rem', color: 'var(--primary-blue)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '12px' }}>Smart Matching</h3>
          <p style={{ color: 'var(--text-light)' }}>Automated algorithms match specific traumas to correct specialists.</p>
        </motion.div>

        <motion.div 
          className="hover-card"
          whileHover={{ y: -5 }}
        >
          <FaHandsHelping style={{ fontSize: '2rem', color: 'var(--primary-blue)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '12px' }}>24/7 Support</h3>
          <p style={{ color: 'var(--text-light)' }}>Because health emergencies never sleep, neither do we.</p>
        </motion.div>
      </div>
    </section>
  );
};

export default WhyChooseUsSection;
