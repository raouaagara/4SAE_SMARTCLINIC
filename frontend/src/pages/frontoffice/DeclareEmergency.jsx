import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEmergency } from '../../services/emergencyService';
import { FaExclamationTriangle, FaMapMarkerAlt, FaNotesMedical, FaCheckCircle, FaPhoneAlt, FaArrowLeft } from 'react-icons/fa';

const DeclareEmergency = ({ showToast }) => {
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!description || !location) throw new Error("Please fill all required fields");
      
      await createEmergency({
        patient: "Current User", // Mock mapped to authenticated user
        description,
        severity,
        location,
        author: 'Patient'
      });
      
      if(showToast) showToast('Emergency declared successfully. Help is on the way.');
      navigate('/');
    } catch (err) {
      if(showToast) showToast('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-700">
      <div className="max-w-3xl mx-auto">
        
        {/* Navigation Link */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors mb-8"
        >
          <FaArrowLeft className="text-[8px]" /> Return to home
        </button>

        {/* Emergency Alert Banner */}
        <div className="bg-rose-600 rounded-[2rem] p-8 md:p-10 mb-8 shadow-2xl shadow-rose-200 overflow-hidden relative group">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
            <div className="bg-white/20 p-5 rounded-3xl backdrop-blur-md border border-white/30 animate-pulse">
              <FaExclamationTriangle className="text-white text-3xl" />
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Immediate Assistance</h1>
              <p className="text-rose-100 font-bold mt-1 text-sm">Life-threatening situation? Call emergency services immediately.</p>
            </div>
            <div className="md:ml-auto">
              <a href="tel:911" className="flex items-center gap-3 px-8 py-4 bg-white text-rose-600 rounded-2xl font-black shadow-xl hover:bg-rose-50 transition-all uppercase tracking-widest text-xs">
                 <FaPhoneAlt /> Call 911
              </a>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 p-8 md:p-12 border border-slate-100 mb-12">
          <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tighter uppercase">Declare Emergency</h2>
          <p className="text-slate-400 font-medium mb-10 text-sm">Please provide accurate details for the dispatch team.</p>

          <form onSubmit={handleSubmit} className="space-y-10">
            
            <FormGroup label="Symptom Description" icon={<FaNotesMedical />}>
              <textarea 
                className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-400 focus:bg-white transition-all font-medium text-slate-700 shadow-inner resize-none" 
                rows="4"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Briefly describe what happened or what you're feeling..."
                required
              />
            </FormGroup>

            <FormGroup label="Current Location" icon={<FaMapMarkerAlt />}>
              <input 
                type="text" 
                className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-400 focus:bg-white transition-all font-bold text-slate-700 shadow-inner" 
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="At home, Work, Street name..."
                required
              />
            </FormGroup>

            <FormGroup label="Perceived Severity" icon={<FaExclamationTriangle />}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <SeverityOption 
                    label="Low" 
                    desc="Minor pain" 
                    active={severity === 'Low'} 
                    onClick={() => setSeverity('Low')} 
                    color="rose"
                 />
                 <SeverityOption 
                    label="Medium" 
                    desc="Severe pain" 
                    active={severity === 'Medium'} 
                    onClick={() => setSeverity('Medium')} 
                    color="rose"
                 />
                 <SeverityOption 
                    label="Critical" 
                    desc="Life-threatening" 
                    active={severity === 'Critical'} 
                    onClick={() => setSeverity('Critical')} 
                    color="rose"
                 />
              </div>
            </FormGroup>

            <button 
              type="submit" 
              className="w-full py-5 bg-slate-900 border-b-4 border-slate-700 hover:bg-rose-600 hover:border-rose-800 text-white rounded-3xl font-black shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4 uppercase tracking-[0.2em] text-sm group" 
              disabled={loading}
            >
              {loading ? (
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Submit Emergency Request <FaCheckCircle className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">SmartClinic Emergency Response System v2.0</p>
        </div>
      </div>
    </div>
  );
};

const FormGroup = ({ label, icon, children }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2 px-1">
      <span className="text-rose-400 text-xs">{icon}</span>
      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</label>
    </div>
    {children}
  </div>
);

const SeverityOption = ({ label, desc, active, onClick, color }) => (
  <button
    type="button"
    onClick={onClick}
    className={`p-6 rounded-3xl border-2 transition-all text-left ${
      active 
      ? `bg-rose-50 border-rose-500 shadow-lg shadow-rose-200/50` 
      : `bg-white border-slate-100 hover:border-slate-200`
    }`}
  >
    <div className={`text-xs font-black uppercase tracking-widest mb-1 ${active ? 'text-rose-600' : 'text-slate-400'}`}>
      {label}
    </div>
    <div className={`text-xs font-bold leading-tight ${active ? 'text-rose-900' : 'text-slate-500'}`}>
      {desc}
    </div>
  </button>
);

export default DeclareEmergency;
