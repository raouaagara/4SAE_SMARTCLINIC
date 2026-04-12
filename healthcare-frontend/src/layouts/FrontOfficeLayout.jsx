import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHospital, FaStethoscope, FaArrowUp, FaEnvelope, FaPhone, FaMapMarkerAlt, FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';

const FrontOfficeLayout = () => {
  const { user, login, logout, register } = useAuth();
  const location = useLocation();
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowTopBtn(true);
      } else {
        setShowTopBtn(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isHome = location.pathname === '/';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Sticky Navbar */}
      <nav className="sticky-navbar">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-blue)', textDecoration: 'none' }}>
          <FaHospital /> SmartClinic
        </Link>
        
        <div className="nav-links">
          <Link to="/">Home</Link>
          {isHome && (
            <>
              <a href="#about">About Us</a>
              <a href="#services">Services</a>
              <a href="#contact">Contact</a>
            </>
          )}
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
              <button onClick={login} className="btn" style={{ color: 'var(--primary-blue)', background: 'transparent' }}>Se connecter</button>
              <button onClick={register} className="btn btn-primary">S'inscrire</button>
            </>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Premium Footer */}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'white' }}>
              <FaStethoscope /> SmartClinic
            </h3>
            <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '24px' }}>
              Your smart, fast, and reliable healthcare platform. We prioritize your health with cutting-edge emergency management and seamless doctor assignment.
            </p>
            <div style={{ display: 'flex', gap: '16px', fontSize: '1.2rem' }}>
              <a href="#!"><FaFacebook /></a>
              <a href="#!"><FaTwitter /></a>
              <a href="#!"><FaLinkedin /></a>
            </div>
          </div>
          
          <div>
            <h3 style={{ color: 'white', marginBottom: '16px' }}>Quick Links</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to="/">Home</Link>
              {isHome ? <a href="#about">About Us</a> : <Link to="/">About Us</Link>}
              {isHome ? <a href="#services">Services</a> : <Link to="/">Services</Link>}
              <Link to="/doctors">Our Doctors</Link>
            </div>
          </div>

          <div>
            <h3 style={{ color: 'white', marginBottom: '16px' }}>Get in Touch</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: '#cbd5e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FaMapMarkerAlt style={{ color: 'var(--secondary-blue)' }} />
                <span>123 Medical Drive, Health City 10001</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FaPhone style={{ color: 'var(--secondary-blue)' }} />
                <span>+1 (800) 123-4567</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FaEnvelope style={{ color: 'var(--secondary-blue)' }} />
                <span>support@smartclinic.com</span>
              </div>
            </div>
          </div>
        </div>
        
        <div style={{ borderTop: '1px solid #334155', paddingTop: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} SmartClinic. All Rights Reserved.
        </div>
      </footer>

      {/* Back to Top */}
      {showTopBtn && (
        <button onClick={scrollToTop} className="back-to-top" aria-label="Back to top">
          <FaArrowUp />
        </button>
      )}
    </div>
  );
};

export default FrontOfficeLayout;
