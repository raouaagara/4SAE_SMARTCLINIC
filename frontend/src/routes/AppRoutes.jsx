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
import BookAppointmentCalendar from '../pages/frontoffice/BookAppointmentCalendar';
import MyAppointments from '../pages/frontoffice/MyAppointments';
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
        <Route path="book-appointment" element={<BookAppointmentCalendar showToast={showToast} />} />
        <Route path="my-appointments" element={<PrivateRoute roles={['Patient']}><MyAppointments /></PrivateRoute>} />
      </Route>

      {/* Back Office Routes */}
      <Route path="/admin" element={<PrivateRoute roles={['Admin', 'Doctor']}><BackOfficeLayout /></PrivateRoute>}>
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
    </Routes>
  );
};

export default AppRoutes;
