import React from 'react';
import { motion } from 'framer-motion';
import { FaBolt, FaStethoscope, FaDesktop } from 'react-icons/fa';

const AboutSection = () => {
  return (
    <section className="section-padding" id="about" style={{ backgroundColor: '#fff' }}>
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="section-title">About Us</h2>
        <p className="section-subtitle">
          SmartClinic is an intelligent healthcare platform designed to bridge the gap between patients in need and medical professionals ready to help. We prioritize rapid response and secure, streamlined care.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px', marginTop: '40px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="icon-wrapper" style={{ margin: '0 auto 24px auto', backgroundColor: '#fee2e2', color: '#ef4444' }}>
              <FaBolt />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Fast Emergency Response</h3>
            <p style={{ color: 'var(--text-light)' }}>Immediate routing to active staff when critical alerts are generated through our platform.</p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div className="icon-wrapper" style={{ margin: '0 auto 24px auto', backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
              <FaStethoscope />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Smart Doctor Assignment</h3>
            <p style={{ color: 'var(--text-light)' }}>Matches your condition intelligently with available specialized doctors on duty.</p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div className="icon-wrapper" style={{ margin: '0 auto 24px auto', backgroundColor: '#dcfce7', color: '#16a34a' }}>
              <FaDesktop />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Real-time Monitoring</h3>
            <p style={{ color: 'var(--text-light)' }}>Integrated dashboards for active status updates, wait times, and ambulance tracking.</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default AboutSection;
