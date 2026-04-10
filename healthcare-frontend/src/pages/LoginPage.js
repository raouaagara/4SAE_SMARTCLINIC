// src/pages/LoginPage.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { keycloak, initialized, login, isAdmin, isDoctor, isPatient } = useAuth();

  if (!initialized) return null;

  if (keycloak?.authenticated) {
    if (isAdmin)   return <Navigate to="/admin/dashboard" />;
    if (isDoctor)  return <Navigate to="/doctor/dashboard" />;
    if (isPatient) return <Navigate to="/patient/dashboard" />;
  }

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="bg-circle c1" />
        <div className="bg-circle c2" />
        <div className="bg-circle c3" />
      </div>

      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z" fill="#1a73c8" fillOpacity="0.15"/>
              <path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z" stroke="#1a73c8" strokeWidth="1.5"/>
              <path d="M11 9H13V11H15V13H13V15H11V13H9V11H11V9Z" fill="#1a73c8"/>
            </svg>
          </div>
          <h1>HealthCare</h1>
          <p>Système de gestion médicale</p>
        </div>

        <div className="login-divider" />

        <div className="login-info">
          <p>
            Connectez-vous avec votre compte Keycloak.<br />
            Votre tableau de bord s'affichera selon votre rôle :
          </p>
          <div className="role-pills">
            <span className="pill admin">Admin</span>
            <span className="pill doctor">Médecin</span>
            <span className="pill patient">Patient</span>
          </div>
        </div>

        <button className="login-btn" onClick={login}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
            <polyline points="10 17 15 12 10 7"/>
            <line x1="15" y1="12" x2="3" y2="12"/>
          </svg>
          Se connecter via Keycloak
        </button>

        <p className="login-note">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          Realm : <code>healthcare</code> · Port : <code>8180</code>
        </p>
      </div>
    </div>
  );
}