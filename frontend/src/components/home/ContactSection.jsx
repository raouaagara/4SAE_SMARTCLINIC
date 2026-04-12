import React from 'react';
import { motion } from 'framer-motion';

const ContactSection = () => {
  return (
    <section className="section-padding" id="contact" style={{ backgroundColor: '#f8fafc' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="section-title">Get In Touch</h2>
        <p className="section-subtitle">Have questions or need special accommodation? Send us a message and our support team will respond promptly.</p>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" placeholder="e.g. John Doe" />
            </div>
            
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="john@example.com" />
            </div>

            <div className="form-group">
              <label className="form-label">Your Message</label>
              <textarea className="form-textarea" rows="4" placeholder="How can we help you?"></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }}>
              Send Message
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
