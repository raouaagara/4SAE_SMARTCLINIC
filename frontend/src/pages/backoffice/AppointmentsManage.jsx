import React, { useEffect, useState } from 'react';
import { getAppointments } from '../../services/appointmentService';
import Badge from '../../components/Badge';

const AppointmentsManage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAppointments().then(data => {
      setAppointments(data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Manage Appointments</h1>
      
      <div className="card">
        {loading ? (
             <div style={{display:'flex', justifyContent:'center', padding:'40px'}}><div className="spinner"></div></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(a => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td style={{ fontWeight: 500 }}>{a.patientName}</td>
                    <td>{a.doctorName}</td>
                    <td>{new Date(a.datetime).toLocaleString()}</td>
                    <td><Badge type={a.status === 'Confirmed' ? 'green' : 'orange'} text={a.status} /></td>
                    <td>
                      <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Confirm</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentsManage;
