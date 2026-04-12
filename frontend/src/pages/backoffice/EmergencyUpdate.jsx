import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEmergencyById, updateEmergency } from '../../services/emergencyService';
import { getDoctors } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

const EmergencyUpdate = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [emergency, setEmergency] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [doctor, setDoctor] = useState('');
  const [doctorId, setDoctorId] = useState(null);
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const emgData = await getEmergencyById(id);
      const docData = await getDoctors();
      
      if(emgData) {
        // Access Control
        if (user?.role === 'Doctor' && emgData.doctor !== user.name) {
          navigate('/admin/emergencies');
          return;
        }

        setEmergency(emgData);
        setStatus(emgData.status);
        setSeverity(emgData.severity);
        setDoctor(emgData.doctor);
        setDoctorId(emgData.doctorId);
        setDescription(emgData.description);
        setNotes(emgData.notes);
      }
      setDoctors(docData);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateEmergency(id, { status, severity, doctor, doctorId, description, notes });
      navigate('/admin/emergencies');
    } catch(err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if(loading) return <div style={{display:'flex', justifyContent:'center', padding:'50px'}}><div className="spinner"></div></div>;
  if(!emergency) return <div style={{padding:'50px', textAlign:'center'}}>Emergency not found!</div>;

  return (
    <div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/admin/emergencies')}>← Back to List</button>
        <h1 style={{ margin: 0 }}>Update Emergency: {emergency.id}</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        {/* Left Col: Read-only info & Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Incident Information</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div><strong>Patient:</strong> <span style={{ color: 'var(--text-light)' }}>{emergency.patient}</span></div>
              <div><strong>Location:</strong> <span style={{ color: 'var(--text-light)' }}>{emergency.location}</span></div>
              <div><strong>Reported At:</strong> <span style={{ color: 'var(--text-light)' }}>{new Date(emergency.date).toLocaleString()}</span></div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Audit Timeline</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {emergency.history?.map((log, i) => (
                <div key={i} style={{ borderLeft: '2px solid var(--primary-blue)', paddingLeft: '12px' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '4px' }}>
                    {new Date(log.timestamp).toLocaleTimeString()} · {log.author}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-dark)', fontWeight: 500 }}>
                    {log.comment}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Update Form */}
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Update Details</h2>

          {/* Stepper Workflow */}
          <div className="stepper-container">
            {['WAITING', 'IN_PROGRESS', 'TREATED'].map((stepStatus, idx) => {
              const stages = ['WAITING', 'IN_PROGRESS', 'TREATED'];
              const currentIdx = stages.indexOf(status);
              const isCompleted = idx < currentIdx || (status === 'TREATED' && idx === 2) || emergency.archived;
              const isActive = idx === currentIdx && !emergency.archived;
              const canClick = !emergency.archived && (idx === currentIdx + 1); // only next step allowed
              
              return (
                <div key={stepStatus} className={`stepper-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                  <div 
                    className="step-circle" 
                    style={{ cursor: canClick ? 'pointer' : 'default', transition: 'transform 0.2s' }}
                    onClick={() => canClick && setStatus(stepStatus)}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </div>
                  <div className="step-label">{stepStatus.replace('_', ' ')}</div>
                </div>
              );
            })}
          </div>
          {emergency.archived && <div style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--danger-color)', fontWeight: 'bold' }}>Record is Archived (Read-Only)</div>}

          <form onSubmit={handleUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Severity Level</label>
                {user.role === 'Doctor' || emergency.archived ? (
                   <div style={{ padding: '12px 16px', background: 'var(--background-gray)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-dark)' }}>{severity}</div>
                ) : (
                  <select className="form-select" value={severity} onChange={(e) => setSeverity(e.target.value)} disabled={emergency.archived}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="Critical">Critical</option>
                  </select>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Assigned Doctor</label>
              {user.role === 'Doctor' || emergency.archived ? (
                <div style={{ padding: '12px 16px', background: 'var(--background-gray)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-dark)' }}>{doctor || 'Unassigned'}</div>
              ) : (
                <select 
                  className="form-select" 
                  value={doctor} 
                  onChange={(e) => {
                    const selectedDoc = doctors.find(d => d.name === e.target.value);
                    setDoctor(e.target.value);
                    setDoctorId(selectedDoc ? selectedDoc.id : null);
                  }} 
                  disabled={emergency.archived}
                >
                  <option value="">Unassigned</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.name}>{d.name} ({d.specialty})</option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Incident Description</label>
              {user.role === 'Doctor' || emergency.archived ? (
                <div style={{ padding: '12px 16px', background: 'var(--background-gray)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-dark)' }}>{description}</div>
              ) : (
                <textarea 
                  className="form-textarea" 
                  rows="3"
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={emergency.archived}
                />
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Internal Medical Notes</label>
              <textarea 
                className="form-textarea" 
                rows="4"
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter confidential notes, prescriptions, or updates here..."
                disabled={emergency.archived}
              />
            </div>

            {!emergency.archived && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '32px' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving Changes..." : "Update Emergency"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmergencyUpdate;
