import React, { useEffect, useState } from 'react';
import { getPatients } from '../../services/patientService';
import Badge from '../../components/Badge';
import { FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      const data = await getPatients();
      setPatients(data);
      setLoading(false);
    };
    fetchPatients();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Patient Directory</h1>
        <button className="btn btn-primary">Add Patient</button>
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
                  <th>Date of Birth</th>
                  <th>Blood Group</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td>{p.dob}</td>
                    <td>{p.bg}</td>
                    <td><Badge type={p.status === 'Active' ? 'green' : 'red'} text={p.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => navigate(`/admin/patients/${p.id}`)} title="View Profile">
                          <FaEye />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '6px' }} title="Edit">
                          <FaEdit />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px' }} title="Delete">
                          <FaTrash />
                        </button>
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

export default PatientList;
