import React, { useEffect, useState } from 'react';
import { getDoctors } from '../../services/doctorService';
import Badge from '../../components/Badge';
import { FaEdit, FaTrash } from 'react-icons/fa';

const DoctorList = () => {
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Doctor Management</h1>
        <button className="btn btn-primary">Add Doctor</button>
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
                  <th>Name</th>
                  <th>Specialty</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(d => (
                  <tr key={d.id}>
                    <td>{d.id}</td>
                    <td style={{ fontWeight: 500 }}>{d.name}</td>
                    <td>{d.specialty}</td>
                    <td>{d.phone}</td>
                    <td><Badge type={d.available ? 'green' : 'red'} text={d.available ? 'Available' : 'Busy / Off'} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px' }} title="Edit"><FaEdit /></button>
                        <button className="btn btn-danger" style={{ padding: '6px' }} title="Delete"><FaTrash /></button>
                      </div>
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

export default DoctorList;
