import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { FaBell, FaUserCircle, FaSignOutAlt, FaSearch } from 'react-icons/fa';

const BackOfficeLayout = () => {
  const { user, logout } = useAuth();
  const { notifications, getUnreadCount, markAllAsRead } = useNotification();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotifClick = () => {
    setNotifOpen(!notifOpen);
    if (!notifOpen) markAllAsRead();
  };

  const unreadCount = getUnreadCount();

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content">
        {/* Advanced Top Navbar */}
        <div className="topbar">
          <div className="topbar-search">
            <FaSearch style={{ color: 'var(--text-light)', marginRight: '8px' }} />
            <input type="text" placeholder="Search across dashboard..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '250px' }} />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={handleNotifClick}>
              <FaBell style={{ fontSize: '1.2rem', color: 'var(--text-light)' }} />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '-5px', right: '-5px', backgroundColor: 'var(--danger-color)', color: 'white', fontSize: '0.65rem', padding: '2px 5px', borderRadius: '50%', fontWeight: 'bold' }}>
                  {unreadCount}
                </span>
              )}

              {notifOpen && (
                <div style={{ position: 'absolute', right: '-10px', top: '40px', backgroundColor: 'white', border: '1px solid var(--border-color)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', width: '300px', zIndex: 100, overflow: 'hidden', padding: '8px' }}>
                  <h4 style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-color)', marginBottom: '8px', color: 'var(--text-dark)' }}>Notifications</h4>
                  {notifications.map(n => (
                    <div key={n.id} style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9', fontSize: '0.85rem' }}>
                      <p style={{ margin: 0, color: 'var(--text-dark)' }}>{n.message}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{new Date(n.date).toLocaleTimeString()}</span>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-light)', fontSize: '0.85rem' }}>No new notifications.</div>
                  )}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <div 
                style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '4px 8px', borderRadius: '8px', transition: 'background-color 0.2s' }}
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="user-profile-trigger"
              >
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>{user?.name || 'Administrator'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{user?.role || 'Admin'}</div>
                </div>
                <FaUserCircle style={{ fontSize: '2rem', color: 'var(--primary-blue)' }} />
              </div>

              {dropdownOpen && (
                <div style={{ position: 'absolute', right: 0, top: '50px', backgroundColor: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-md)', width: '200px', zIndex: 100, overflow: 'hidden' }}>
                  <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
                    <strong>{user?.name}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{user?.role}</span>
                  </div>
                  <button 
                    onClick={handleLogout} 
                    style={{ width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--danger-color)', fontSize: '0.95rem' }}
                    className="dropdown-item"
                  >
                    <FaSignOutAlt /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="page-content fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default BackOfficeLayout;
