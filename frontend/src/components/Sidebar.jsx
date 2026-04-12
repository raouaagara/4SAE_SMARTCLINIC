import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FaHospital, FaUsers, FaExclamationTriangle, FaUserMd, FaAmbulance, FaCalendarCheck, FaCog, FaChartBar } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();

  const { user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: <FaHospital />, exact: true, roles: ['Admin'] },
    { name: 'Patients', path: '/admin/patients', icon: <FaUsers />, roles: ['Admin'] },
    { name: 'Emergencies', path: '/admin/emergencies', icon: <FaExclamationTriangle />, exact: true, roles: ['Admin', 'Doctor'] },
    { name: 'Emg Analytics', path: '/admin/emergencies/analytics', icon: <FaChartBar />, roles: ['Admin'] },
    { name: 'Doctors', path: '/admin/doctors', icon: <FaUserMd />, roles: ['Admin'] },
    { name: 'Ambulances', path: '/admin/ambulances', icon: <FaAmbulance />, roles: ['Admin'] },
    { name: 'Appointments', path: '/admin/appointments', icon: <FaCalendarCheck />, roles: ['Admin'] },
    { name: 'Users', path: '/admin/users', icon: <FaCog />, roles: ['Admin'] }
  ];

  const filteredMenuItems = menuItems.filter(item => 
    !item.roles || item.roles.includes(user?.role || 'Admin')
  );

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <FaHospital style={{ marginRight: '10px' }} />
        <span>SmartClinic</span>
      </div>
      <div className="nav-menu">
        {filteredMenuItems.map(item => {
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
