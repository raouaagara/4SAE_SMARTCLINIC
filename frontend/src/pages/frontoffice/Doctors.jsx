import React, { useEffect, useState } from 'react';
import { getDoctors } from '../../services/doctorService';
import { Link } from 'react-router-dom';
import Badge from '../../components/Badge';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      setLoading(true);
      const data = await getDoctors();
      setDoctors(data);
      setLoading(false);
    };
    fetchDocs();
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '8px' }}>Our Medical Team</h1>
      <p style={{ color: 'var(--text-light)', marginBottom: '32px' }}>Find the right specialist for your needs.</p>

      {loading ? (
        <div style={{display:'flex', justifyContent:'center', padding:'40px'}}><div className="spinner"></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {doctors.map(doc => (
            <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--secondary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: 'var(--primary-blue)' }}>
                  {doc.name.charAt(0)}
                </div>
                <Badge type={doc.available ? 'green' : 'orange'} text={doc.available ? 'Available' : 'Limited availability'} />
              </div>
              <h2 style={{ fontSize: '1.25rem', margin: '0 0 4px 0' }}>{doc.name}</h2>
              <p style={{ color: 'var(--primary-blue)', fontWeight: 500, margin: '0 0 16px 0' }}>{doc.specialty}</p>
              
              <div style={{ marginTop: 'auto' }}>
                <Link to="/book-appointment" className="btn btn-secondary" style={{ width: '100%', textDecoration: 'none', justifyContent: 'center' }}>
                  Book Appointment
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Doctors;
