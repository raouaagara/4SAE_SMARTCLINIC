import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginUser, loginDoctorByEmail } from '../../services/authService';
import { getDoctors } from '../../services/doctorService';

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
      // If login looks like an email, try doctor login
      if (username.includes('@')) {
        const doctors = await getDoctors();
        const user = await loginDoctorByEmail(username, password, doctors);
        login(user);
        if(showToast) showToast(`Bienvenue, Dr. ${user.name}`);
        navigate(`/doctor/${user.doctorData.backendId}`);
      } else {
        // Original mock login for admin and patient
        const user = await loginUser(username, password);
        login(user);
        if(showToast) showToast(`Welcome back, ${user.name}`);
        
        if (user.role === 'Admin') {
          navigate('/admin');
        } else {
          navigate('/patient');
        }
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
          Doctor: [doctor email] / 123<br/>
          Patient: patient1 / 123<br/>
          <br/>
          <strong>Doctors in Database:</strong><br/>
          • asmaibrahim1920@gmail.com<br/>
          • hassan.ali@healthcare.com<br/>
          • hassan.ali+1@healthcare.com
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
