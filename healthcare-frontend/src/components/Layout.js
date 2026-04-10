// src/components/Layout.js
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  admin: [
    { path: '/admin/dashboard', icon: '◈', label: 'Tableau de bord' },
    { path: '/admin/patients',  icon: '👥', label: 'Patients' },
    { path: '/admin/doctors',   icon: '🩺', label: 'Médecins' },
  ],
  doctor: [
    { path: '/doctor/dashboard', icon: '◈', label: 'Mon tableau de bord' },
    { path: '/doctor/patients',  icon: '👥', label: 'Mes patients' },
  ],
  patient: [
    { path: '/patient/dashboard', icon: '◈', label: 'Mon espace' },
  ],
};

const roleLabels = {
  admin:   'Administrateur',
  doctor:  'Médecin',
  patient: 'Patient',
};

export default function Layout({ children, role }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const items = navItems[role] || [];

  return (
    <div className="layout">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z"/>
                <path d="M11 9H13V11H15V13H13V15H11V13H9V11H11V9Z" fill="white" stroke="none"/>
              </svg>
            </div>
            {!collapsed && <span className="logo-text">HealthCare</span>}
          </div>
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '▶' : '◀'}
          </button>
        </div>

        {!collapsed && (
          <div className="role-badge">
            <span className="role-label">{roleLabels[role] || role}</span>
          </div>
        )}

        <nav className="sidebar-nav">
          {items.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {/* Toggle dark/light */}
          <button
            onClick={() => setDark(!dark)}
            style={{
              display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 8,
              justifyContent: collapsed ? 'center' : 'flex-start',
              background: 'none', border: '1px solid var(--border)',
              color: 'var(--text-muted)', padding: '8px 10px', borderRadius: 8,
              cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font)',
              width: '100%', transition: 'all 0.15s',
            }}
            title={dark ? 'Mode clair' : 'Mode sombre'}
          >
            <span style={{ fontSize: 16 }}>{dark ? '☀️' : '🌙'}</span>
            {!collapsed && (dark ? 'Mode clair' : 'Mode sombre')}
          </button>

          <div className="user-info">
            <div className="user-avatar">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <div className="user-name">{user?.name}</div>
                <div className="user-email">{user?.email}</div>
              </div>
            )}
          </div>

          <button className="logout-btn" onClick={logout} title="Déconnexion">
            {collapsed ? '⏻' : '⏻ Déconnexion'}
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}