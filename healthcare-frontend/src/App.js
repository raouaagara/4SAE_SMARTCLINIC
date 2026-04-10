// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import keycloak from './keycloak';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';
import PatientsPage from './pages/PatientsPage';
import DoctorPatientsPage from './pages/DoctorPatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import './styles.css';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { keycloak, initialized, user } = useAuth();

  if (!initialized) {
    return (
      <div className="loading-screen">
        <div className="pulse-ring" />
        <p>Connexion en cours...</p>
      </div>
    );
  }

  if (!keycloak.authenticated) {
    return <Navigate to="/" />;
  }

  if (allowedRoles && !allowedRoles.some(r => user.roles.includes(r))) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};

const AppRoutes = () => {
  const { keycloak, initialized, isAdmin, isDoctor, isPatient } = useAuth();

  if (!initialized) {
    return (
      <div className="loading-screen">
        <div className="pulse-ring" />
        <p>Initialisation...</p>
      </div>
    );
  }

  const getDashboardRedirect = () => {
    if (isAdmin)   return '/admin/dashboard';
    if (isDoctor)  return '/doctor/dashboard';
    if (isPatient) return '/patient/dashboard';
    return '/no-role'; // authentifié mais sans rôle assigné
  };

  return (
    <Routes>

      {/* Page d'accueil — redirige vers dashboard si déjà connecté */}
      <Route
        path="/"
        element={
          keycloak.authenticated
            ? <Navigate to={getDashboardRedirect()} />
            : <HomePage />
        }
      />

      {/* /login redirige vers la HomePage */}
      <Route path="/login" element={<Navigate to="/" />} />

      {/* Compte créé mais sans rôle assigné */}
      <Route
        path="/no-role"
        element={
          <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'DM Sans', sans-serif",
            background: '#f8fafc',
            color: '#0a2540',
            textAlign: 'center',
            padding: '40px 20px',
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: '#e8f4fd', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              marginBottom: 24,
            }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
                stroke="#1a73c8" strokeWidth="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 600, marginBottom: 12 }}>
              Compte créé avec succès ✅
            </h2>
            <p style={{ fontSize: 16, color: '#4a6080', maxWidth: 400, lineHeight: 1.7, marginBottom: 8 }}>
              Votre compte a bien été créé, mais aucun rôle ne lui a encore été assigné.
            </p>
            <p style={{ fontSize: 15, color: '#4a6080', maxWidth: 400, lineHeight: 1.7, marginBottom: 32 }}>
              Veuillez contacter un <strong>administrateur</strong> pour obtenir l'accès à la plateforme.
            </p>
            <button
              onClick={() => keycloak.logout({ redirectUri: window.location.origin })}
              style={{
                background: '#1a73c8', color: 'white', border: 'none',
                padding: '12px 28px', borderRadius: 10, fontSize: 15,
                fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Retour à l'accueil
            </button>
          </div>
        }
      />

      {/* Accès refusé */}
      <Route
        path="/unauthorized"
        element={
          <div style={{
            minHeight: '100vh',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            fontFamily: "'DM Sans', sans-serif",
            background: '#f8fafc', color: '#0a2540', textAlign: 'center',
            padding: '40px 20px',
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: '#fee2e2', display: 'flex',
              alignItems: 'center', justifyContent: 'center', marginBottom: 24,
            }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
                stroke="#dc2626" strokeWidth="1.8">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 600, marginBottom: 12 }}>Accès refusé</h2>
            <p style={{ fontSize: 16, color: '#4a6080', marginBottom: 32 }}>
              Vous n'avez pas les droits nécessaires pour accéder à cette page.
            </p>
            <button
              onClick={() => keycloak.logout({ redirectUri: window.location.origin })}
              style={{
                background: '#dc2626', color: 'white', border: 'none',
                padding: '12px 28px', borderRadius: 10, fontSize: 15,
                fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Déconnexion
            </button>
          </div>
        }
      />

      {/* ── Admin ── */}
      <Route path="/admin/*" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Layout role="admin">
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="patients"  element={<PatientsPage />} />
              <Route path="doctors"   element={<DoctorsPage />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* ── Doctor ── */}
      <Route path="/doctor/*" element={
        <ProtectedRoute allowedRoles={['doctor', 'admin']}>
          <Layout role="doctor">
            <Routes>
              <Route path="dashboard" element={<DoctorDashboard />} />
              <Route path="patients" element={<DoctorPatientsPage />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* ── Patient ── */}
      <Route path="/patient/*" element={
        <ProtectedRoute allowedRoles={['patient', 'admin']}>
          <Layout role="patient">
            <Routes>
              <Route path="dashboard" element={<PatientDashboard />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Toute URL inconnue → accueil */}
      <Route path="*" element={<Navigate to="/" />} />

    </Routes>
  );
};

function App() {
  return (
    <ReactKeycloakProvider
      authClient={keycloak}
      initOptions={{
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        checkLoginIframe: false,
        pkceMethod: 'S256',
      }}
    >
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ReactKeycloakProvider>
  );
}

export default App;
