import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPatientById } from '../../services/patientService';
import { getEmergencies } from '../../services/emergencyService';
import Badge from '../../components/Badge';

const PatientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [emergencies, setPatientEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const data = await getPatientById(id);
      setPatient(data);
      
      const emgData = await getEmergencies();
      // Match loosely since names are dummy data
      setPatientEmergencies(emgData.filter(e => e.patient.includes(data?.name?.split(' ')[0] || 'Unknown')));
      
      setLoading(false);
    };
    fetchProfile();
  }, [id]);

  if (loading) return <div style={{display:'flex', justifyContent:'center', padding:'50px'}}><div className="spinner"></div></div>;
  if (!patient) return <div>Patient not found.</div>;

  return (
    <div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/admin/patients')}>← Back</button>
        <h1 style={{ margin: 0 }}>Patient Profile: {patient.name}</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Personal Info</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div><strong>ID:</strong> <span style={{ color: 'var(--text-light)' }}>{patient.id}</span></div>
            <div><strong>DOB:</strong> <span style={{ color: 'var(--text-light)' }}>{patient.dob}</span></div>
            <div><strong>Gender:</strong> <span style={{ color: 'var(--text-light)' }}>{patient.gender}</span></div>
            <div><strong>Blood:</strong> <span style={{ color: 'var(--text-light)' }}>{patient.bg}</span></div>
            <div><strong>Phone:</strong> <span style={{ color: 'var(--text-light)' }}>{patient.phone}</span></div>
            <div style={{ marginTop: '16px' }}>
              <Badge type={patient.status === 'Active' ? 'green' : 'red'} text={patient.status} />
            </div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Emergency History</h2>
          {emergencies.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No prior emergencies found.</p>
          ) : (
             <div className="table-container">
               <table>
                 <thead>
                   <tr>
                     <th>ID</th>
                     <th>Date</th>
                     <th>Severity</th>
                     <th>Status</th>
                   </tr>
                 </thead>
                 <tbody>
                   {emergencies.map(e => (
                     <tr key={e.id}>
                       <td>{e.id}</td>
                       <td>{new Date(e.date).toLocaleDateString()}</td>
                       <td><Badge type={e.severity} /></td>
                       <td><Badge type={e.status} /></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
