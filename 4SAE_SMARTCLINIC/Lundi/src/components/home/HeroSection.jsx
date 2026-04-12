import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  const [text, setText] = useState('');
  const fullText = "Smart, fast and reliable healthcare services";
  
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setText(fullText.slice(0, index));
      index++;
      if (index > fullText.length) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="hero-section" id="hero" style={{ backgroundImage: 'url(/hero-image.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1 }}></div>
      <motion.div 
        className="hero-content"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        style={{ position: 'relative', zIndex: 2 }}
      >
        <h1 className="hero-title" style={{ color: '#ffffff' }}>SmartClinic – Your Health, Our Priority</h1>
        <p className="hero-subtitle" style={{ minHeight: '30px', color: '#e2e8f0' }}>{text}<span style={{ borderRight: '2px solid var(--accent-color)', animation: 'blink 1s step-end infinite' }}>&nbsp;</span></p>
        
        <div style={{ display: 'flex', gap: '16px' }}>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/book-appointment" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              Book Appointment
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/declare-emergency" className="btn btn-danger" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              Declare Emergency
            </Link>
          </motion.div>
        </div>
      </motion.div>
      
      
      {/* Empty block, image is now in background */}
    </section>
  );
};

export default HeroSection;
