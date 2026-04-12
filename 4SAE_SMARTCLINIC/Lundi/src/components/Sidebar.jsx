import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FaHospital, FaUsers, FaExclamationTriangle, FaUserMd, FaAmbulance, FaCalendarCheck, FaCog, FaChartBar } from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: <FaHospital />, exact: true },
    { name: 'Patients', path: '/admin/patients', icon: <FaUsers /> },
    { name: 'Emergencies', path: '/admin/emergencies', icon: <FaExclamationTriangle />, exact: true },
    { name: 'Emg Analytics', path: '/admin/emergencies/analytics', icon: <FaChartBar /> },
    { name: 'Doctors', path: '/admin/doctors', icon: <FaUserMd /> },
    { name: 'Ambulances', path: '/admin/ambulances', icon: <FaAmbulance /> },
    { name: 'Appointments', path: '/admin/appointments', icon: <FaCalendarCheck /> },
    { name: 'Users', path: '/admin/users', icon: <FaCog /> }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <FaHospital style={{ marginRight: '10px' }} />
        <span>SmartClinic</span>
      </div>
      <div className="nav-menu">
        {menuItems.map(item => {
          const isActive = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
          return (
            <NavLink 
              key={item.name} 
              to={item.path} 
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.name}
            </NavLink>
          );
        })}
      </div>
      <div style={{ padding: '24px', fontSize: '0.8rem', color: 'var(--text-light)', borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
        v1.0 Admin System
      </div>
    </div>
  );
};

export default Sidebar;
