import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHospital, FaStethoscope, FaArrowUp, FaEnvelope, FaPhone, FaMapMarkerAlt, FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';

const FrontOfficeLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHome = location.pathname === '/';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="sticky-navbar">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-blue)', textDecoration: 'none' }}>
          <FaHospital /> SmartClinic
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          {isHome && (<><a href="#about">About Us</a><a href="#services">Services</a><a href="#contact">Contact</a></>)}
          <Link to="/doctors">Doctors</Link>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {user ? (
            <>
              <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>Bonjour, {user.name}</span>
              {(user.isAdmin || user.isDoctor) ? (
                <Link to="/admin" className="btn btn-secondary">Tableau de bord</Link>
              ) : (
                <Link to="/dashboard" className="btn btn-secondary">Mon espace</Link>
              )}
              <button onClick={logout} className="btn" style={{ color: 'var(--danger-color)', background: 'transparent', padding: '0 8px' }}>Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn" style={{ color: 'var(--primary-blue)', background: 'transparent' }}>Se connecter</Link>
              <Link to="/register" className="btn btn-primary">S'inscrire</Link>
            </>
          )}
        </div>
      </nav>

      <main style={{ flex: 1 }}><Outlet /></main>

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'white' }}>
              <FaStethoscope /> SmartClinic
            </h3>
            <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '24px' }}>
              Your smart, fast, and reliable healthcare platform.
            </p>
            <div style={{ display: 'flex', gap: '16px', fontSize: '1.2rem' }}>
              <a href="#!"><FaFacebook /></a><a href="#!"><FaTwitter /></a><a href="#!"><FaLinkedin /></a>
            </div>
          </div>
          <div>
            <h3 style={{ color: 'white', marginBottom: '16px' }}>Quick Links</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to="/">Home</Link>
              <Link to="/doctors">Our Doctors</Link>
            </div>
          </div>
          <div>
            <h3 style={{ color: 'white', marginBottom: '16px' }}>Get in Touch</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: '#cbd5e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><FaMapMarkerAlt style={{ color: 'var(--secondary-blue)' }} /><span>123 Medical Drive, Health City</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><FaPhone style={{ color: 'var(--secondary-blue)' }} /><span>+1 (800) 123-4567</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><FaEnvelope style={{ color: 'var(--secondary-blue)' }} /><span>support@smartclinic.com</span></div>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #334155', paddingTop: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} SmartClinic. All Rights Reserved.
        </div>
      </footer>

      {showTopBtn && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="back-to-top" aria-label="Back to top">
          <FaArrowUp />
        </button>
      )}
    </div>
  );
};

export default FrontOfficeLayout;
