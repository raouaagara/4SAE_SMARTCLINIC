import React, { useEffect, useState } from 'react';
import { getAmbulances, updateAmbulanceStatus } from '../../services/ambulanceService';
import Badge from '../../components/Badge';
import { FaMapMarkerAlt, FaAmbulance } from 'react-icons/fa';

const AmbulanceList = () => {
  const [ambulances, setAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAmbulances = async () => {
    setLoading(true);
    const data = await getAmbulances();
    setAmbulances(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAmbulances();
  }, []);

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Available' ? 'Busy' : 'Available';
    await updateAmbulanceStatus(id, newStatus);
    fetchAmbulances();
  };

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Ambulance Fleet Tracking</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Fleet Status</h2>
          {loading ? (
             <div style={{display:'flex', justifyContent:'center', padding:'40px'}}><div className="spinner"></div></div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Plates</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ambulances.map(a => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td style={{ fontWeight: 500 }}>{a.plates}</td>
                      <td><Badge type={a.status === 'Available' ? 'green' : 'orange'} text={a.status} /></td>
                      <td>
                        <button 
                          className={`btn ${a.status === 'Available' ? 'btn-danger' : 'btn-primary'}`}
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          onClick={() => toggleStatus(a.id, a.status)}
                        >
                          Mark as {a.status === 'Available' ? 'Busy' : 'Available'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaMapMarkerAlt /> Live Map Tracker
          </h2>
          <div style={{ 
            flex: 1, 
            minHeight: '300px', 
            backgroundColor: '#e5e7eb', 
            borderRadius: '8px', 
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Extremely simple CSS map placeholder */}
            <div style={{ position: 'absolute', top: '20%', left: '30%', color: 'var(--danger-color)', fontSize: '2rem' }}>
              <FaAmbulance />
            </div>
            <div style={{ position: 'absolute', top: '60%', left: '70%', color: 'var(--success-color)', fontSize: '2rem' }}>
              <FaAmbulance />
            </div>
            <p style={{ color: 'var(--text-light)', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.7)', padding: '4px 8px', borderRadius: '4px' }}>
              Map Integration Placeholder
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmbulanceList;
