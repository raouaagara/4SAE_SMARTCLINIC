import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginUser } from '../../services/authService';

const Login = ({ showToast }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await loginUser(username, password);
      login(user);
      if(showToast) showToast(`Welcome back, ${user.name}`);
      
      // Route based on role
      if (user.role === 'Admin' || user.role === 'Doctor') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      if(showToast) showToast('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Login</h2>
        
        <div style={{ background: 'var(--warning-bg)', padding: '16px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.85rem' }}>
          <strong>Mock Credentials:</strong><br/>
          Admin: admin / admin<br/>
          Doctor: drsmith / 123<br/>
          Patient: patient1 / 123
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              className="form-input" 
              value={username} onChange={e => setUsername(e.target.value)} required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              value={password} onChange={e => setPassword(e.target.value)} required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }} disabled={loading}>
            {loading ? <div className="spinner" style={{width: '20px', height: '20px'}}></div> : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
