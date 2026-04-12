import React, { useEffect, useState } from 'react';
import { getAppointments, updateAppointment, deleteAppointment } from '../../services/appointmentService';
import { getUsers } from '../../services/authService';
import Badge from '../../components/Badge';
import { FaEdit, FaTrash, FaTimes, FaCalendar } from 'react-icons/fa';

const AppointmentsManage = () => {
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appts, userList] = await Promise.all([getAppointments(), getUsers()]);
      
      const userMap = {};
      userList.forEach(u => {
        userMap[u.id] = u;
      });
      
      setUsers(userMap);
      setAppointments(appts);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
    setLoading(false);
  };

  const handleEdit = (appointment) => {
    setEditModal(appointment);
    setFormData({
      appointmentDate: new Date(appointment.appointmentDate).toISOString().slice(0, 16),
      status: appointment.status,
      notes: appointment.notes || ''
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateAppointment(editModal.id, {
        ...editModal,
        appointmentDate: new Date(formData.appointmentDate).toISOString(),
        status: formData.status,
        notes: formData.notes
      });
      setEditModal(null);
      fetchData();
      alert('Appointment updated successfully!');
    } catch (err) {
      alert('Update failed: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this appointment?')) {
      try {
        await deleteAppointment(id);
        fetchData();
        alert('Appointment deleted successfully!');
      } catch (err) {
        alert('Delete failed: ' + err.message);
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      PENDING: { type: 'yellow', text: 'Pending' },
      CONFIRMED: { type: 'green', text: 'Confirmed' },
      CANCELLED: { type: 'red', text: 'Cancelled' },
      COMPLETED: { type: 'blue', text: 'Completed' }
    };
    return statusMap[status] || { type: 'gray', text: status };
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1><FaCalendar style={{ marginRight: '10px' }} />Appointment Management</h1>
        <button className="btn btn-primary" onClick={fetchData}>Refresh</button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{display:'flex', justifyContent:'center', padding:'40px'}}><div className="spinner"></div></div>
        ) : appointments.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No appointments found
          </div>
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
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(apt => (
                  <tr key={apt.id}>
                    <td>{apt.id}</td>
                    <td style={{ fontWeight: 500 }}>{users[apt.patientId]?.name || 'Unknown'}</td>
                    <td>{users[apt.doctorId]?.name || 'Unknown'}</td>
                    <td>{new Date(apt.appointmentDate).toLocaleString()}</td>
                    <td><Badge {...getStatusBadge(apt.status)} /></td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {apt.notes || '-'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => handleEdit(apt)} title="Edit">
                          <FaEdit />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px' }} onClick={() => handleDelete(apt.id)} title="Delete">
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

      {editModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Edit Appointment</h2>
              <button onClick={() => setEditModal(null)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}><FaTimes /></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label">Patient</label>
                <input type="text" className="form-input" value={users[editModal.patientId]?.name || ''} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Doctor</label>
                <input type="text" className="form-input" value={users[editModal.doctorId]?.name || ''} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Date & Time</label>
                <input type="datetime-local" className="form-input" value={formData.appointmentDate} onChange={e => setFormData({...formData, appointmentDate: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-input" rows="3" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Update Appointment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsManage;
