import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEmergency } from '../services/emergencyService';
import { FaPlus, FaMapMarkerAlt, FaExclamationCircle, FaUserInjured, FaArrowLeft, FaHistory } from 'react-icons/fa';

const EmergencyCreate = ({ showToast }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    patient: '',
    description: '',
    severity: 'Medium',
    location: ''
  });
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if(!formData.patient || !formData.description || !formData.location) {
        throw new Error("Please fill all required fields");
      }
      
      await createEmergency(formData);
      if(showToast) showToast("Emergency record created successfully!");
      navigate('/admin/emergencies');
    } catch (err) {
      if(showToast) showToast("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-10 border-b border-slate-100">
        <div>
          <button 
            onClick={() => navigate('/admin/emergencies')}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors mb-2"
          >
            <FaArrowLeft className="text-[8px]" /> Back to command list
          </button>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Declare <span className="text-indigo-600">Emergency</span></h1>
          <p className="text-slate-500 font-medium mt-1">Initialize a new medical intervention with immediate priority.</p>
        </div>
        
        <div className="bg-white px-6 py-4 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
             <FaHistory className="text-sm" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entry Date/Time</span>
            <span className="text-sm font-bold text-slate-800 tracking-tight">{currentTime}</span>
          </div>
        </div>
      </div>
      
      {/* Form Container */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-rose-500 to-indigo-500 rounded-[2.5rem] blur opacity-5 group-hover:opacity-10 transition duration-1000"></div>
        
        <form onSubmit={handleSubmit} className="relative bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 p-8 md:p-12 border border-slate-100 overflow-hidden">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Left Column */}
            <div className="space-y-8">
              <FormGroup label="Patient Identity" icon={<FaUserInjured />}>
                <input 
                  type="text" 
                  name="patient"
                  value={formData.patient}
                  onChange={handleChange}
                  placeholder="Full Name or Patient ID"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-bold text-slate-700 shadow-inner"
                />
              </FormGroup>

              <FormGroup label="Incident Location" icon={<FaMapMarkerAlt />}>
                <input 
                  type="text" 
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Triage A, Hallway 3"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-bold text-slate-700 shadow-inner"
                />
              </FormGroup>

              <FormGroup label="Triage Severity" icon={<FaExclamationCircle />}>
                <div className="relative group/select">
                  <select 
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    className={`w-full appearance-none px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-bold cursor-pointer shadow-inner ${
                      formData.severity === 'Critical' ? 'text-rose-600' : 
                      formData.severity === 'High' ? 'text-amber-600' : 'text-slate-700'
                    }`}
                  >
                    <option value="Low">Low - Monitored State</option>
                    <option value="Medium">Medium - Urgent Assessment</option>
                    <option value="High">High - Priority Intervention</option>
                    <option value="Critical">Critical - Life Threatening</option>
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300 group-focus-within/select:text-indigo-400 transition-colors">
                    ▼
                  </div>
                </div>
              </FormGroup>
            </div>

            {/* Right Column */}
            <div className="space-y-8">
              <FormGroup label="Condition Diagnostics" icon={<FaPlus />}>
                <textarea 
                  name="description"
                  rows="9"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Provide precise details of the symptoms, vitals, or the incident circumstances..."
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-medium text-slate-700 shadow-inner resize-none"
                />
              </FormGroup>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-12 pt-10 border-t border-slate-100 flex items-center justify-between bg-slate-50/30 -mx-12 px-12 -mb-12 py-10 rounded-b-[2rem]">
            <div className="hidden md:flex items-center gap-3 text-slate-400">
               <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
               <span className="text-[10px] font-black uppercase tracking-widest">Mandatory fields required</span>
            </div>
            
            <div className="flex items-center gap-4 w-full md:w-auto">
              <button 
                type="button"
                onClick={() => navigate('/admin/emergencies')}
                className="flex-1 md:flex-none px-8 py-4 rounded-2xl font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-widest text-[10px]"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 md:flex-none px-12 py-4 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-slate-900/10 active:scale-95 transition-all flex items-center justify-center gap-4 uppercase tracking-[0.2em] text-[10px]"
              >
                {loading ? (
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    Deploy Intervention <FaPlus className="text-[8px]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const FormGroup = ({ label, icon, children }) => (
  <div className="space-y-3">
    <div className="flex items-center gap-2 px-1">
      <span className="text-indigo-400 text-xs">{icon}</span>
      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</label>
    </div>
    {children}
  </div>
);

export default EmergencyCreate;
