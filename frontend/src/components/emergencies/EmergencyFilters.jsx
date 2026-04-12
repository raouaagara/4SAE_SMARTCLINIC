import React from 'react';
import { FaSearch, FaFilter, FaRedoAlt, FaTimes } from 'react-icons/fa';

const EmergencyFilters = ({ filters, setFilters, doctors, onReset }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const toggleDelayed = () => {
    setFilters(prev => ({ ...prev, delayedOnly: !prev.delayedOnly }));
  };

  const activeFilterCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'delayedOnly') return value === true;
    return value !== '';
  }).length;

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm shadow-indigo-500/5 mb-8 transition-all">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Search Input */}
        <div className="flex-grow flex items-center bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-0.5 focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-400 focus-within:bg-white transition-all duration-300">
          <FaSearch className="text-slate-400 mr-3 text-sm" />
          <input 
            type="text" 
            name="searchTerm"
            placeholder="Search by patient, ID or condition..." 
            value={filters.searchTerm}
            onChange={handleChange}
            className="bg-transparent w-full py-3 outline-none text-slate-700 placeholder:text-slate-400 font-semibold text-sm"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3">
          <select 
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs font-bold text-slate-600 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white cursor-pointer transition-all duration-300 min-w-[140px]"
          >
            <option value="">All Statuses</option>
            <option value="WAITING">Waiting</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="TREATED">Treated</option>
          </select>

          <select 
            name="severity"
            value={filters.severity}
            onChange={handleChange}
            className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs font-bold text-slate-600 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white cursor-pointer transition-all duration-300 min-w-[140px]"
          >
            <option value="">All Severities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <select 
            name="doctorId"
            value={filters.doctorId}
            onChange={handleChange}
            className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs font-bold text-slate-600 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white cursor-pointer transition-all duration-300 min-w-[160px]"
          >
            <option value="">All Doctors</option>
            {doctors.map(doc => (
              <option key={doc.id} value={doc.id}>{doc.name}</option>
            ))}
          </select>

          {/* Quick Delayed Toggle */}
          <button 
            onClick={toggleDelayed}
            className={`flex items-center gap-2.5 px-5 py-3.5 rounded-2xl text-xs font-bold transition-all duration-300 border ${
              filters.delayedOnly 
                ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm shadow-amber-200/20' 
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${filters.delayedOnly ? 'bg-amber-500 animate-pulse' : 'bg-slate-300'}`}></span>
            Delayed Only
          </button>

          {/* Reset Button */}
          {(activeFilterCount > 0) && (
            <button 
              onClick={onReset}
              className="flex items-center gap-2 px-4 py-3.5 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all duration-300"
            >
              <FaRedoAlt className="text-[10px]" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 pt-5 border-t border-slate-100/60">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1.5 px-1">
            <FaFilter className="text-[9px]" /> Active Filters ({activeFilterCount}):
          </span>
          {filters.searchTerm && (
            <Badge text={`Search: ${filters.searchTerm}`} onRemove={() => setFilters(p => ({...p, searchTerm: ''}))} />
          )}
          {filters.status && (
            <Badge text={`Status: ${filters.status}`} onRemove={() => setFilters(p => ({...p, status: ''}))} />
          )}
          {filters.severity && (
            <Badge text={`Severity: ${filters.severity}`} onRemove={() => setFilters(p => ({...p, severity: ''}))} />
          )}
          {filters.doctorId && (
            <Badge text={`Doctor: ${doctors.find(d => d.id === filters.doctorId)?.name}`} onRemove={() => setFilters(p => ({...p, doctorId: ''}))} />
          )}
          {filters.delayedOnly && (
            <Badge text="Delayed Cases" onRemove={() => setFilters(p => ({...p, delayedOnly: false}))} color="bg-amber-50 text-amber-700 border-amber-100" />
          )}
        </div>
      )}
    </div>
  );
};

const Badge = ({ text, onRemove, color = "bg-indigo-50 text-indigo-700 border-indigo-100" }) => (
  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold border ${color} shadow-sm transition-all animate-in fade-in zoom-in duration-300`}>
    {text}
    <button onClick={onRemove} className="hover:text-rose-500 transition-colors ml-1 p-0.5 rounded-md hover:bg-white/50">
      <FaTimes className="text-[8px]" />
    </button>
  </span>
);

export default EmergencyFilters;
