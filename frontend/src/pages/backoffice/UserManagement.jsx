import React, { useEffect, useState } from 'react';
import { getUsers } from '../../services/authService';
import Badge from '../../components/Badge';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const data = await getUsers();
      setUsers(data);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>User Management</h1>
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
                  <th>Username</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td style={{ fontWeight: 500 }}>{user.name}</td>
                    <td>{user.username}</td>
                    <td>
                      <Badge 
                        type={user.role === 'Admin' ? 'red' : user.role === 'Doctor' ? 'blue' : 'green'} 
                        text={user.role} 
                      />
                    </td>
                    <td>
                      <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Edit Role</button>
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

export default UserManagement;
