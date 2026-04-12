import React from 'react';
import { motion } from 'framer-motion';

const TestimonialsSection = () => {
  return (
    <section className="section-padding" style={{ backgroundColor: '#fff' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="section-title">What Our Patients Say</h2>
        <p className="section-subtitle">Real experiences from our community</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
        <motion.div className="card" whileHover={{ scale: 1.02 }} style={{ background: '#f8fafc' }}>
          <div style={{ color: '#fbbf24', fontSize: '1.5rem', marginBottom: '16px' }}>★★★★★</div>
          <p style={{ fontStyle: 'italic', marginBottom: '24px', color: 'var(--text-dark)' }}>
            "The emergency declaration tool saved my life. Knowing an ambulance was on the way within seconds gave me incredible peace of mind."
          </p>
          <div style={{ fontWeight: 600 }}>— Melissa R.</div>
        </motion.div>

        <motion.div className="card" whileHover={{ scale: 1.02 }} style={{ background: '#f8fafc' }}>
          <div style={{ color: '#fbbf24', fontSize: '1.5rem', marginBottom: '16px' }}>★★★★★</div>
          <p style={{ fontStyle: 'italic', marginBottom: '24px', color: 'var(--text-dark)' }}>
            "SmartClinic is the cleanest healthcare booking system I've used. Found a top cardiologist and booked my slot in less than 2 minutes."
          </p>
          <div style={{ fontWeight: 600 }}>— Robert K.</div>
        </motion.div>

        <motion.div className="card" whileHover={{ scale: 1.02 }} style={{ background: '#f8fafc' }}>
          <div style={{ color: '#fbbf24', fontSize: '1.5rem', marginBottom: '16px' }}>★★★★★</div>
          <p style={{ fontStyle: 'italic', marginBottom: '24px', color: 'var(--text-dark)' }}>
            "The 24/7 support is phenomenal. Whenever I needed to check my records or get an appointment changed, it happened flawlessly."
          </p>
          <div style={{ fontWeight: 600 }}>— Sarah L.</div>
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
