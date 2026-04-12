import React from 'react';
import { motion } from 'framer-motion';

const HowItWorksSection = () => {
  return (
    <section className="section-padding" style={{ backgroundColor: '#f8fafc' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="section-title">How It Works</h2>
        <p className="section-subtitle">A seamless process designed to get you the care you need, fast.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '800px', margin: '0 auto', position: 'relative' }}>
        {/* Timeline Line */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '32px', width: '2px', backgroundColor: 'var(--border-color)', zIndex: 0 }}></div>

        <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--primary-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}>1</div>
          <div className="card" style={{ flex: 1 }}>
            <h3>Register or Login</h3>
            <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Create an account to securely store your medical history or log in to your existing Patient Portal.</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--primary-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}>2</div>
          <div className="card" style={{ flex: 1 }}>
            <h3>Declare or Book</h3>
            <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Use the main dashboard to either declare an immediate emergency or book an appointment with our elite doctors.</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }} style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--primary-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}>3</div>
          <div className="card" style={{ flex: 1 }}>
            <h3>Get Assistance Rapidly</h3>
            <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>The system actively assigns your ticket to available staff or dispatches an ambulance based on severity.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
