import React, { useEffect, useState } from 'react';
import { getArchivedEmergencies, restoreEmergency } from '../services/emergencyService';
import Badge from '../components/Badge';
import { FaUndo, FaSearch } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const EmergencyArchive = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [archived, setArchived] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getArchivedEmergencies();
      setArchived(data);
      setFiltered(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setFiltered(
      archived.filter(emg => emg.patient.toLowerCase().includes(searchFilter.toLowerCase()) || emg.id.includes(searchFilter))
    );
  }, [searchFilter, archived]);

  const handleRestore = async (id) => {
    await restoreEmergency(id);
    addNotification(`Emergency #${id} successfully restored to active queue.`, 'info');
    fetchData();
  };

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Archived Emergencies</h1>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0 12px', maxWidth: '400px' }}>
          <FaSearch color="var(--text-light)" />
          <input 
            type="text" 
            placeholder="Search by Patient Name or ID..." 
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            style={{ border: 'none', background: 'transparent', width: '100%', padding: '12px', outline: 'none' }}
          />
        </div>
      </div>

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
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Date</th>
                  {user.role === 'Admin' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(emg => (
                  <tr key={emg.id} style={{ opacity: 0.6, filter: 'grayscale(0.5)' }}>
                    <td style={{ color: 'var(--text-light)' }}>{emg.id}</td>
                    <td style={{ color: 'var(--text-light)', fontWeight: 500 }}>{emg.patient}</td>
                    <td><Badge type={emg.severity} /></td>
                    <td><Badge type={emg.status} /></td>
                    <td style={{ color: 'var(--text-light)' }}>{new Date(emg.date).toLocaleDateString()}</td>
                    {user.role === 'Admin' && (
                      <td>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '8px' }} 
                          onClick={() => handleRestore(emg.id)} 
                          title="Restore"
                        >
                          <FaUndo /> Restore
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={user.role === 'Admin' ? '6' : '5'} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>No archived emergencies found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmergencyArchive;
