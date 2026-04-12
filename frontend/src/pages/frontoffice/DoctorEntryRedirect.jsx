import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDoctors } from '../../services/doctorService';

const DoctorEntryRedirect = () => {
  const { user } = useAuth();
  const [targetPath, setTargetPath] = useState(null);

  useEffect(() => {
    const resolveDoctor = async () => {
      if (!user) return;

      try {
        const doctors = await getDoctors();
        const normalizedUserName = (user.name || '').replace(/^Dr\.?\s*/i, '').trim().toLowerCase();
        const matchedDoctor = doctors.find(doctor => {
          const normalizedDoctorName = (doctor.name || '').replace(/^Dr\.?\s*/i, '').trim().toLowerCase();
          return normalizedDoctorName === normalizedUserName;
        });

        if (matchedDoctor) {
          setTargetPath(`/doctor/${matchedDoctor.backendId}`);
          return;
        }
      } catch (error) {
        console.error('Unable to resolve doctor account', error);
      }

      setTargetPath('/admin/doctors');
    };

    resolveDoctor();
  }, [user]);

  if (!targetPath) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return <Navigate to={targetPath} replace />;
};

export default DoctorEntryRedirect;
