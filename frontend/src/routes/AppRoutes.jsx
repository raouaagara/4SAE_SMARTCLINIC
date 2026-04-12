import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import FrontOfficeLayout from '../layouts/FrontOfficeLayout';
import BackOfficeLayout from '../layouts/BackOfficeLayout';

import PatientDashboard from '../pages/frontoffice/PatientDashboard';
import DeclareEmergency from '../pages/frontoffice/DeclareEmergency';
import Doctors from '../pages/frontoffice/Doctors';
import BookAppointment from '../pages/frontoffice/BookAppointment';
import Home from '../pages/frontoffice/Home';
import Login from '../pages/frontoffice/Login';
import Register from '../pages/frontoffice/Register';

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

const PrivateRoute = ({ children, roles }) => {
  const { user, isAdmin, isDoctor, isPatient } = useAuth();
  if (!user) return <Navigate to="/login" />;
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
  const { user, isAdmin, isDoctor, isPatient } = useAuth();

  const getDashboardRedirect = () => {
    if (isAdmin || isDoctor) return '/admin';
    if (isPatient) return '/dashboard';
    return '/';
  };

  return (
    <Routes>
      <Route path="/" element={<FrontOfficeLayout />}>
        <Route index element={user ? <Navigate to={getDashboardRedirect()} /> : <Home />} />
        <Route path="login"    element={<Login showToast={showToast} />} />
        <Route path="register" element={<Register showToast={showToast} />} />
        <Route path="dashboard" element={<PrivateRoute roles={['patient']}><PatientDashboard /></PrivateRoute>} />
        <Route path="declare-emergency" element={<DeclareEmergency showToast={showToast} />} />
        <Route path="doctors"           element={<Doctors />} />
        <Route path="book-appointment"  element={<BookAppointment showToast={showToast} />} />
      </Route>

      <Route path="/admin" element={<PrivateRoute roles={['admin', 'doctor']}><BackOfficeLayout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="users"                    element={<UserManagement />} />
        <Route path="patients"                 element={<PatientList />} />
        <Route path="patients/:id"             element={<PatientProfile />} />
        <Route path="doctors"                  element={<DoctorList />} />
        <Route path="ambulances"               element={<AmbulanceList />} />
        <Route path="emergencies"              element={<EmergencyList />} />
        <Route path="emergencies/new"          element={<EmergencyCreate showToast={showToast} />} />
        <Route path="emergencies/analytics"   element={<EmergencyAnalytics />} />
        <Route path="emergencies/:id"          element={<EmergencyUpdate />} />
        <Route path="emergencies/archived"    element={<EmergencyArchive />} />
        <Route path="appointments"             element={<AppointmentsManage />} />
        <Route path="settings"                 element={<Settings />} />
      </Route>

      <Route path="/unauthorized" element={
        <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', padding:'40px' }}>
          <h2>Accès refusé</h2>
          <p style={{ color:'#4a6080', marginBottom:'24px' }}>Vous n'avez pas les droits nécessaires.</p>
          <a href="/" style={{ background:'#dc2626', color:'white', padding:'10px 24px', borderRadius:'8px', textDecoration:'none' }}>Retour</a>
        </div>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
