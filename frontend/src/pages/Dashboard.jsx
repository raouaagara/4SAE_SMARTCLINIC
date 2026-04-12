import React, { useEffect, useState } from 'react';
import { getEmergencies } from '../services/emergencyService';
import { getPatients } from '../services/patientService';
import { getDoctors } from '../services/doctorService';
import StatsCard from '../components/StatsCard';
import Badge from '../components/Badge';
import { FaHeartbeat, FaExclamationTriangle, FaUserMd, FaUsers } from 'react-icons/fa';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalPatients: 0, totalEmergencies: 0, critical: 0, activeDoctors: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock Data for Charts
  const growthData = [
    { name: 'Mon', patients: 120, emergencies: 4 },
    { name: 'Tue', patients: 125, emergencies: 6 },
    { name: 'Wed', patients: 135, emergencies: 3 },
    { name: 'Thu', patients: 150, emergencies: 8 },
    { name: 'Fri', patients: 155, emergencies: 5 },
    { name: 'Sat', patients: 160, emergencies: 12 },
    { name: 'Sun', patients: 165, emergencies: 7 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const emgs = await getEmergencies();
        const pts = await getPatients();
        const docs = await getDoctors();
        
        setStats({
          totalPatients: pts.length,
          totalEmergencies: emgs.length,
          critical: emgs.filter(e => e.severity === 'Critical').length,
          activeDoctors: docs.filter(d => d.available).length
        });

        // Get 5 most recent
        const sorted = [...emgs].sort((a,b) => new Date(b.date) - new Date(a.date));
        setRecent(sorted.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div style={{display:'flex', justifyContent:'center', marginTop:'50px'}}><div className="spinner"></div></div>;
  }

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Admin Dashboard</h1>
      
      <div className="stats-grid">
        <StatsCard title="Total Patients" value={stats.totalPatients} icon={<FaUsers />} color="var(--primary-blue)" />
        <StatsCard title="Total Emergencies" value={stats.totalEmergencies} icon={<FaExclamationTriangle />} color="var(--warning-color)" />
        <StatsCard title="Critical Cases" value={stats.critical} icon={<FaHeartbeat />} color="var(--danger-color)" />
        <StatsCard title="Active Doctors" value={stats.activeDoctors} icon={<FaUserMd />} color="var(--success-color)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', marginBottom: '24px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Weekly Patient Growth</h2>
          <div style={{ height: '300px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="patients" stroke="var(--primary-blue)" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Emergencies Activity</h2>
          <div style={{ height: '300px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
              <BarChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="emergencies" fill="var(--danger-color)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '16px', fontSize: '1.2rem' }}>Recent Emergencies</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Severity</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(emg => (
                <tr key={emg.id}>
                  <td style={{ color: 'var(--text-light)', fontWeight: 500 }}>#{emg.id}</td>
                  <td style={{ fontWeight: 600 }}>{emg.patient}</td>
                  <td><Badge type={emg.severity} /></td>
                  <td><Badge type={emg.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>View</button>
                    </div>
                  </td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No recent emergencies</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="pagination-container">
          <span style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>Showing 1 to {recent.length} of {stats.totalEmergencies} entries</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="pagination-btn" disabled>Previous</button>
            <button className="pagination-btn active" style={{ backgroundColor: 'var(--primary-blue)', color: 'white', borderColor: 'var(--primary-blue)' }}>1</button>
            <button className="pagination-btn">2</button>
            <button className="pagination-btn">3</button>
            <button className="pagination-btn">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
