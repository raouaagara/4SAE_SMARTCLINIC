import React from 'react';
import { motion } from 'framer-motion';
import { FaEye, FaEdit, FaUserMd, FaAmbulance, FaTrashAlt, FaClock } from 'react-icons/fa';

const EmergencyRow = ({ emergency, onAction, onStatusChange }) => {
  const isDelayed = emergency.status === 'WAITING' && (Date.now() - new Date(emergency.date).getTime() > 1800000);
  const isCritical = emergency.severity === 'Critical';

  const severityColors = {
    'Low': 'bg-slate-100 text-slate-600 border-slate-200',
    'Medium': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    'High': 'bg-amber-50 text-amber-700 border-amber-100',
    'Critical': 'bg-rose-100 text-rose-700 border-rose-200 animate-pulse'
  };

  const statusColors = {
    'WAITING': 'bg-slate-100 text-slate-600 border-slate-200',
    'IN_PROGRESS': 'bg-sky-50 text-sky-700 border-sky-100',
    'TREATED': 'bg-emerald-50 text-emerald-700 border-emerald-100'
  };

  return (
    <motion.tr 
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      whileHover={{ backgroundColor: 'rgba(248, 250, 252, 0.8)' }}
      className={`group transition-all duration-300 ${isDelayed ? 'bg-amber-50/40' : 'bg-white'} ${isCritical ? 'bg-rose-50/30' : ''}`}
    >
      {/* ID Column */}
      <td className="px-6 py-5">
        <div className="flex flex-col">
          <span className="text-[11px] font-black text-slate-400 group-hover:text-indigo-600 transition-colors uppercase tracking-widest">
            {emergency.id.split('-')[1] || emergency.id}
          </span>
          {isDelayed && (
            <span className="inline-flex items-center gap-1 text-[9px] font-black text-amber-600 uppercase tracking-widest mt-0.5">
              <FaClock className="text-[8px] animate-pulse" /> Delayed
            </span>
          )}
        </div>
      </td>

      {/* Patient Details */}
      <td className="px-6 py-5">
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
            {emergency.patient}
          </span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight truncate max-w-[240px] mt-0.5 opacity-80" title={emergency.description}>
            {emergency.description}
          </span>
        </div>
      </td>

      {/* Severity */}
      <td className="px-6 py-5">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${severityColors[emergency.severity] || severityColors.Medium} shadow-sm transition-all group-hover:shadow-md`}>
          {emergency.severity}
        </span>
      </td>

      {/* Status */}
      <td className="px-6 py-5">
        <div className="relative inline-block group/status">
          <select 
            value={emergency.status}
            onChange={(e) => onStatusChange(emergency.id, e.target.value)}
            className={`appearance-none px-3.5 py-1.5 pr-8 rounded-xl text-[10px] font-black uppercase tracking-widest border cursor-pointer outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm ${statusColors[emergency.status]}`}
          >
            <option value="WAITING">Waiting</option>
            <option value="IN_PROGRESS">Active</option>
            <option value="TREATED">Resolved</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[8px] opacity-40">
             ▼
          </div>
        </div>
      </td>

      {/* Assignment */}
      <td className="px-6 py-5">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center gap-2.5">
            <div className={`w-6 h-6 rounded-lg ${emergency.doctor ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'} flex items-center justify-center text-[10px] shadow-sm`}>
               <FaUserMd />
            </div>
            <span className={`text-[11px] uppercase tracking-tight ${emergency.doctor ? 'font-bold text-slate-700' : 'text-slate-400 font-medium italic'}`}>
              {emergency.doctor || 'Unassigned'}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className={`w-6 h-6 rounded-lg ${emergency.ambulance ? 'bg-sky-100 text-sky-600' : 'bg-slate-100 text-slate-400'} flex items-center justify-center text-[10px] shadow-sm`}>
               <FaAmbulance />
            </div>
            <span className={`text-[11px] uppercase tracking-tight ${emergency.ambulance ? 'font-bold text-slate-700' : 'text-slate-400 font-medium italic'}`}>
              {emergency.ambulance || 'Standby'}
            </span>
          </div>
        </div>
      </td>

      {/* Date */}
      <td className="px-6 py-5">
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-bold tracking-tight">{new Date(emergency.date).toLocaleDateString()}</span>
          <span className="text-[10px] text-slate-400 font-black uppercase tracking-tighter mt-0.5">{new Date(emergency.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </td>

      {/* Actions */}
      <td className="px-6 py-5 text-right pr-10">
        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
          <ActionButton 
            icon={<FaEye />} 
            color="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50" 
            onClick={() => onAction('VIEW', emergency)} 
            label="Details"
          />
          <ActionButton 
            icon={<FaEdit />} 
            color="text-slate-400 hover:text-sky-600 hover:bg-sky-50" 
            onClick={() => onAction('EDIT', emergency)} 
            label="Edit"
          />
          <ActionButton 
            icon={<FaUserMd />} 
            color="text-slate-400 hover:text-emerald-600 hover:bg-emerald-50" 
            onClick={() => onAction('ASSIGN_DOCTOR', emergency)} 
            label="Assign Doctor"
          />
          <ActionButton 
            icon={<FaAmbulance />} 
            color="text-slate-400 hover:text-amber-600 hover:bg-amber-50" 
            onClick={() => onAction('ASSIGN_AMBULANCE', emergency)} 
            label="Dispatch"
          />
          <div className="w-px h-4 bg-slate-100 mx-1"></div>
          <ActionButton 
            icon={<FaTrashAlt />} 
            color="text-slate-400 hover:text-rose-600 hover:bg-rose-50" 
            onClick={() => onAction('DELETE', emergency)} 
            label="Archive"
          />
        </div>
      </td>
    </motion.tr>
  );
};

const ActionButton = ({ icon, color, onClick, label }) => (
  <button 
    onClick={onClick}
    title={label}
    className={`p-2 rounded-xl transition-all active:scale-90 shadow-sm hover:shadow-md border border-transparent hover:border-current/10 ${color}`}
  >
    <div className="text-xs">
      {icon}
    </div>
  </button>
);

export default EmergencyRow;
