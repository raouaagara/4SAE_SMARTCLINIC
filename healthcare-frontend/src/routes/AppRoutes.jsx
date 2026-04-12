import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import FrontOfficeLayout from '../layouts/FrontOfficeLayout';
import BackOfficeLayout from '../layouts/BackOfficeLayout';

// Front Office Pages
import PatientDashboard from '../pages/frontoffice/PatientDashboard';
import DeclareEmergency from '../pages/frontoffice/DeclareEmergency';
import Doctors from '../pages/frontoffice/Doctors';
import BookAppointment from '../pages/frontoffice/BookAppointment';
import Home from '../pages/frontoffice/Home';

// Back Office Pages
import Dashboard from '../pages/Dashboard';
import EmergencyList from '../pages/EmergencyList';
import EmergencyArchive from '../pages/EmergencyArchive';
import EmergencyCreate from '../pages/EmergencyCreate';
import EmergencyAnalytics from '../pages/backoffice/EmergencyAnalytics';
import Settings from '../pages/Settings';
import UserManagement from '../pages/backoffice/UserManagement';
import PatientList from '../pages/backoffice/PatientList';
import PatientProfile from '../pages/backoffice/PatientProfile';
import DoctorList from '../pages/backoffice/DoctorList';
import AmbulanceList from '../pages/backoffice/AmbulanceList';
import EmergencyUpdate from '../pages/backoffice/EmergencyUpdate';
import AppointmentsManage from '../pages/backoffice/AppointmentsManage';

const LoadingScreen = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif", background: '#f8fafc',
  }}>
    <p style={{ color: '#4a6080', fontSize: 16 }}>Connexion en cours...</p>
  </div>
);

const PrivateRoute = ({ children, roles }) => {
  const { keycloak, initialized, isAdmin, isDoctor, isPatient } = useAuth();

  if (!initialized) return <LoadingScreen />;
  if (!keycloak?.authenticated) return <Navigate to="/" />;

  if (roles) {
    const hasRole =
      (roles.includes('admin')   && isAdmin)  ||
      (roles.includes('doctor')  && isDoctor) ||
      (roles.includes('patient') && isPatient);
    if (!hasRole) return <Navigate to="/unauthorized" />;
  }

  return children;
};

const AppRoutes = ({ showToast }) => {
  const { keycloak, initialized, isAdmin, isDoctor, isPatient } = useAuth();

  if (!initialized) return <LoadingScreen />;

  const getDashboardRedirect = () => {
    if (isAdmin || isDoctor) return '/admin';
    if (isPatient) return '/dashboard';
    return '/no-role';
  };

  return (
    <Routes>
      {/* Front Office */}
      <Route path="/" element={<FrontOfficeLayout />}>
        <Route index element={
          keycloak?.authenticated
            ? <Navigate to={getDashboardRedirect()} />
            : <Home />
        } />
        <Route path="dashboard" element={
          <PrivateRoute roles={['patient']}>
            <PatientDashboard />
          </PrivateRoute>
        } />
        <Route path="declare-emergency" element={<DeclareEmergency showToast={showToast} />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="book-appointment" element={<BookAppointment showToast={showToast} />} />
      </Route>

      {/* Back Office */}
      <Route path="/admin" element={
        <PrivateRoute roles={['admin', 'doctor']}>
          <BackOfficeLayout />
        </PrivateRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="patients" element={<PatientList />} />
        <Route path="patients/:id" element={<PatientProfile />} />
        <Route path="doctors" element={<DoctorList />} />
        <Route path="ambulances" element={<AmbulanceList />} />
        <Route path="emergencies" element={<EmergencyList />} />
        <Route path="emergencies/new" element={<EmergencyCreate showToast={showToast} />} />
        <Route path="emergencies/analytics" element={<EmergencyAnalytics />} />
        <Route path="emergencies/:id" element={<EmergencyUpdate />} />
        <Route path="emergencies/archived" element={<EmergencyArchive />} />
        <Route path="appointments" element={<AppointmentsManage />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Compte sans rôle */}
      <Route path="/no-role" element={
        <div style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: "'DM Sans', sans-serif", background: '#f8fafc',
          color: '#0a2540', textAlign: 'center', padding: '40px 20px',
        }}>
          <h2 style={{ fontSize: 26, fontWeight: 600, marginBottom: 12 }}>Compte créé avec succès ✅</h2>
          <p style={{ fontSize: 16, color: '#4a6080', maxWidth: 400, lineHeight: 1.7, marginBottom: 32 }}>
            Votre compte a bien été créé, mais aucun rôle ne lui a encore été assigné.
            Veuillez contacter un <strong>administrateur</strong>.
          </p>
          <button
            onClick={() => keycloak.logout({ redirectUri: window.location.origin })}
            style={{ background: '#1a73c8', color: 'white', border: 'none', padding: '12px 28px', borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: 'pointer' }}
          >
            Retour à l'accueil
          </button>
        </div>
      } />

      {/* Accès refusé */}
      <Route path="/unauthorized" element={
        <div style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: "'DM Sans', sans-serif", background: '#f8fafc',
          color: '#0a2540', textAlign: 'center', padding: '40px 20px',
        }}>
          <h2 style={{ fontSize: 26, fontWeight: 600, marginBottom: 12 }}>Accès refusé</h2>
          <p style={{ fontSize: 16, color: '#4a6080', marginBottom: 32 }}>
            Vous n'avez pas les droits nécessaires pour accéder à cette page.
          </p>
          <button
            onClick={() => keycloak.logout({ redirectUri: window.location.origin })}
            style={{ background: '#dc2626', color: 'white', border: 'none', padding: '12px 28px', borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: 'pointer' }}
          >
            Déconnexion
          </button>
        </div>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
