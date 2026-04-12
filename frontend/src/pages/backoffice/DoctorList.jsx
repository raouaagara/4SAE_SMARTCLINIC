import React, { useEffect, useState } from 'react';
import { getUsers, updateUser, deleteUser } from '../../services/authService';
import Badge from '../../components/Badge';
import { FaEdit, FaTrash, FaTimes } from 'react-icons/fa';

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    setLoading(true);
    const data = await getUsers();
    setDoctors(data.filter(u => u.role === 'Doctor'));
    setLoading(false);
  };

  const handleEdit = (doctor) => {
    setEditModal(doctor);
    setFormData({ name: doctor.name, email: doctor.email });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateUser(editModal.id, { ...formData, role: 'DOCTOR', password: formData.password || undefined });
      setEditModal(null);
      fetchDoctors();
    } catch (err) {
      alert('Update failed: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this doctor?')) {
      try {
        await deleteUser(id);
        fetchDoctors();
      } catch (err) {
        alert('Delete failed: ' + err.message);
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Doctor Management</h1>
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
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(d => (
                  <tr key={d.id}>
                    <td>{d.id}</td>
                    <td style={{ fontWeight: 500 }}>{d.name}</td>
                    <td>{d.email}</td>
                    <td><Badge type="green" text="Active" /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => handleEdit(d)} title="Edit"><FaEdit /></button>
                        <button className="btn btn-danger" style={{ padding: '6px' }} onClick={() => handleDelete(d.id)} title="Delete"><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Edit Doctor</h2>
              <button onClick={() => setEditModal(null)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}><FaTimes /></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input type="text" className="form-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password (leave empty to keep current)</label>
                <input type="password" className="form-input" value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Update</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorList;
