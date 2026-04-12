import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaUserMd, FaAmbulance, FaInfoCircle, FaSave, FaPaperPlane } from 'react-icons/fa';

const EmergencyModal = ({ isOpen, onClose, type, data, doctors, ambulances, onSave }) => {
  const [formData, setFormData] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [notify, setNotify] = useState(true);

  useEffect(() => {
    if (data) {
      setFormData({ ...data });
    }
  }, [data]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(type, formData, notify);
  };

  // Filter logic for resource selection
  const filteredDoctors = doctors.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAmbulances = ambulances.filter(a => 
    a.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.plates?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTitle = () => {
    switch (type) {
      case 'EDIT': return 'Edit Emergency Case';
      case 'VIEW': return `Emergency Details #${data?.id}`;
      case 'ASSIGN_DOCTOR': return 'Assign Specialist';
      case 'ASSIGN_AMBULANCE': return 'Dispatch Emergency Vehicle';
      default: return 'Emergency Information';
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 10 }}
          className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-100"
        >
          {/* Header */}
          <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-white">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{getTitle()}</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 shrink-0">Case Subject: <span className="text-indigo-600">{data?.patient}</span></p>
            </div>
            <button 
              onClick={onClose}
              className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all shadow-inner"
            >
              <FaTimes className="text-base" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 custom-scrollbar">
            
            {type === 'VIEW' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-2 gap-4">
                  <InfoCard label="Live Status" value={data.status} isBadge />
                  <InfoCard label="Severity Level" value={data.severity} isBadge />
                  <InfoCard label="Timestamp" value={new Date(data.date).toLocaleString()} />
                  <InfoCard label="Lead Specialist" value={data.doctor || 'Pending Assignment'} />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] block mb-3 px-1">Case Brief & Medical Context</label>
                  <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 italic text-slate-600 leading-relaxed text-sm shadow-inner">
                    "{data.description}"
                  </div>
                </div>
                {data.history && (
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] block mb-1 px-1">Operational Timeline</label>
                      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden divide-y divide-slate-50 shadow-sm">
                         {data.history.slice().reverse().map((h, i) => (
                           <div key={i} className="p-4 flex items-start gap-4 hover:bg-slate-50 transition-colors">
                              <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                              <div>
                                 <p className="text-xs font-bold text-slate-800 tracking-tight">{h.comment}</p>
                                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">{new Date(h.timestamp).toLocaleString()} • <span className="text-indigo-600">{h.author}</span></p>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                )}
              </div>
            )}

            {type === 'EDIT' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <FormGroup label="Patient Name">
                    <input 
                      name="patient"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-bold text-slate-700 shadow-inner" 
                      value={formData.patient} 
                      onChange={handleInputChange}
                    />
                  </FormGroup>
                  <FormGroup label="Urgency Level">
                    <select 
                      name="severity"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-bold text-slate-700 shadow-inner appearance-none cursor-pointer" 
                      value={formData.severity} 
                      onChange={handleInputChange}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </FormGroup>
                </div>
                <FormGroup label="Incident Diagnostics">
                  <textarea 
                    name="description"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-medium text-slate-700 shadow-inner resize-none" 
                    rows="5"
                    value={formData.description} 
                    onChange={handleInputChange}
                  />
                </FormGroup>
              </div>
            )}

            {(type === 'ASSIGN_DOCTOR' || type === 'ASSIGN_AMBULANCE') && (
              <div className="space-y-8">
                <div className="relative group/search">
                  <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/search:text-indigo-500 transition-colors" />
                  <input 
                    placeholder={`Search registry for ${type === 'ASSIGN_DOCTOR' ? 'medical staff' : 'emergency units'}...`}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white transition-all font-bold text-slate-700 shadow-inner text-sm" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 max-h-[340px] overflow-y-auto pr-3 custom-scrollbar">
                  {type === 'ASSIGN_DOCTOR' ? (
                    filteredDoctors.map(doc => (
                      <ResourceCard 
                        key={doc.id}
                        icon={<FaUserMd />}
                        title={doc.name}
                        subtitle={doc.specialty}
                        status={doc.available ? 'Available' : 'Busy'}
                        isSelected={formData.doctorId === doc.id}
                        onClick={() => setFormData({...formData, doctorId: doc.id, doctor: doc.name})}
                      />
                    ))
                  ) : (
                    filteredAmbulances.map(amb => (
                      <ResourceCard 
                        key={amb.id}
                        icon={<FaAmbulance />}
                        title={amb.vehicleNumber || amb.plates}
                        subtitle={amb.baseStation || amb.lastLocation}
                        status={amb.status === 'AVAILABLE' || amb.status === 'Available' ? 'Available' : 'Busy'}
                        isSelected={formData.ambulanceId === amb.id}
                        onClick={() => setFormData({...formData, ambulanceId: amb.id, ambulance: amb.vehicleNumber || amb.plates})}
                      />
                    ))
                  )}
                </div>

                <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 flex items-center justify-between shadow-sm">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-indigo-200 shadow-xl ml-1">
                         <FaPaperPlane className="text-sm" />
                      </div>
                      <label htmlFor="notify" className="text-xs font-black text-indigo-900 cursor-pointer select-none uppercase tracking-widest px-1">Dispatch real-time notification</label>
                   </div>
                   <input 
                    id="notify"
                    type="checkbox" 
                    checked={notify} 
                    onChange={(e) => setNotify(e.target.checked)}
                    className="w-6 h-6 accent-indigo-600 rounded-lg cursor-pointer transform scale-110"
                   />
                </div>
              </div>
            )}
          </form>

          {/* Footer */}
          <div className="px-10 py-8 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-4">
            <button 
              onClick={onClose}
              className="px-8 py-3 rounded-2xl font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-widest text-[10px]"
            >
              Discard Changes
            </button>
            {type !== 'VIEW' && (
              <button 
                onClick={handleSubmit}
                className="px-10 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black shadow-xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-3 uppercase tracking-widest text-[10px]"
              >
                {type.startsWith('ASSIGN') ? 'Confirm Dispatch' : 'Commit Updates'}
                <FaSave className="text-xs" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const FormGroup = ({ label, children }) => (
  <div className="space-y-1.5 flex flex-col">
    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">{label}</label>
    {children}
  </div>
);

const InfoCard = ({ label, value, isBadge }) => (
  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">{label}</p>
    {isBadge ? (
      <span className="text-xs font-black text-blue-600">{value}</span>
    ) : (
      <p className="text-sm font-bold text-slate-700 uppercase tracking-tighter truncate">{value}</p>
    )}
  </div>
);

const ResourceCard = ({ icon, title, subtitle, status, isSelected, onClick }) => (
  <button 
    type="button"
    onClick={onClick}
    className={`p-4 rounded-2xl border flex items-center justify-between text-left transition-all ${
      isSelected 
        ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/10' 
        : 'bg-white border-slate-100 hover:border-slate-300'
    }`}
  >
    <div className="flex items-center gap-4">
      <div className={`p-3 rounded-xl ${isSelected ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
        {icon}
      </div>
      <div>
        <h4 className={`text-sm font-bold ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>{title}</h4>
        <p className="text-xs text-slate-500 font-medium">{subtitle}</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${status === 'Available' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter">{status}</span>
    </div>
  </button>
);

const FaSearch = ({ className }) => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className={className} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M505 442.7L405.3 343c-4.5-4.5-10.6-7-17-7H372c27.6-35.3 44-79.7 44-128C416 93.1 322.9 0 208 0S0 93.1 0 208s93.1 208 208 208c48.3 0 92.7-16.4 128-44v16.3c0 6.4 2.5 12.5 7 17l99.7 99.7c9.4 9.4 24.6 9.4 33.9 0l28.3-28.3c9.4-9.4 9.4-24.6.1-34zM208 336c-70.7 0-128-57.2-128-128 0-70.7 57.2-128 128-128s128 57.2 128 128c0 70.7-57.2 128-128 128z"></path></svg>
);

export default EmergencyModal;
