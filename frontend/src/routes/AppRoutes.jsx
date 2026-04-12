import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import FrontOfficeLayout from '../layouts/FrontOfficeLayout';
import BackOfficeLayout from '../layouts/BackOfficeLayout';

// Front Office Pages
// Front Office Pages
import Login from '../pages/frontoffice/Login';
import Register from '../pages/frontoffice/Register';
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

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const AppRoutes = ({ showToast }) => {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Front Office Routes */}
      <Route path="/" element={<FrontOfficeLayout />}>
        {/* We will add real frontend components here next */}
        <Route index element={<Home />} />
        <Route path="dashboard" element={<PrivateRoute roles={['Patient', 'Doctor', 'Admin']}><PatientDashboard /></PrivateRoute>} />
        <Route path="login" element={<Login showToast={showToast} />} />
        <Route path="register" element={<Register showToast={showToast} />} />
        <Route path="declare-emergency" element={<DeclareEmergency showToast={showToast} />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="book-appointment" element={<BookAppointment showToast={showToast} />} />
      </Route>

      {/* Back Office Routes */}
      <Route path="/admin" element={<PrivateRoute roles={['Admin', 'Doctor']}><BackOfficeLayout /></PrivateRoute>}>
        <Route index element={user?.role === 'Doctor' ? <Navigate to="/admin/emergencies" replace /> : <Dashboard />} />
        
        {/* Admin Only Sections */}
        <Route path="users" element={<PrivateRoute roles={['Admin']}><UserManagement /></PrivateRoute>} />
        <Route path="doctors" element={<PrivateRoute roles={['Admin']}><DoctorList /></PrivateRoute>} />
        <Route path="ambulances" element={<PrivateRoute roles={['Admin']}><AmbulanceList /></PrivateRoute>} />
        <Route path="emergencies/analytics" element={<PrivateRoute roles={['Admin']}><EmergencyAnalytics /></PrivateRoute>} />
        <Route path="emergencies/archived" element={<PrivateRoute roles={['Admin']}><EmergencyArchive /></PrivateRoute>} />
        <Route path="settings" element={<PrivateRoute roles={['Admin']}><Settings /></PrivateRoute>} />
        
        {/* Shared/Filtered Sections */}
        <Route path="patients" element={<PrivateRoute roles={['Admin']}><PatientList /></PrivateRoute>} />
        <Route path="patients/:id" element={<PatientProfile />} />
        <Route path="emergencies" element={<EmergencyList />} />
        <Route path="emergencies/new" element={<PrivateRoute roles={['Admin']}><EmergencyCreate showToast={showToast} /></PrivateRoute>} />
        <Route path="emergencies/:id" element={<EmergencyUpdate />} />
        <Route path="appointments" element={<PrivateRoute roles={['Admin']}><AppointmentsManage /></PrivateRoute>} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
