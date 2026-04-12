import React from 'react';
import { FaUserCircle, FaBell } from 'react-icons/fa';

const Navbar = () => {
  return (
    <nav className="top-navbar">
      <div className="navbar-title">
        SmartClinic <span style={{color: 'var(--text-light)', fontWeight: 400}}>| Emergency Management</span>
      </div>
      
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', color: 'var(--text-light)', fontSize: '1.25rem' }}>
        <FaBell style={{ cursor: 'pointer' }} />
        <FaUserCircle style={{ cursor: 'pointer', fontSize: '1.5rem', color: 'var(--primary-blue)' }} />
      </div>
    </nav>
  );
};

export default Navbar;
