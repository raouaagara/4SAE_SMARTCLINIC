import React from 'react';
import { useLocation } from 'react-router-dom';
import AppointmentBooking from '../components/AppointmentBooking';

const Appointments = () => {
  const location = useLocation();
  const selectedDoctor = location.state?.selectedDoctor;

  return (
    <div className="appointment-section">
      <AppointmentBooking selectedDoctor={selectedDoctor} />
    </div>
  );
};

export default Appointments;
