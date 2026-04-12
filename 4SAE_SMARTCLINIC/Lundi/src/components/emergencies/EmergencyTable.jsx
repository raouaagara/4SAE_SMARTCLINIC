import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EmergencyRow from './EmergencyRow';

const EmergencyTable = ({ emergencies, onAction, onStatusChange }) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-indigo-500/5 overflow-hidden flex flex-col transition-all">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100 backdrop-blur-md sticky top-0 z-10">
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest w-24">Reference</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient / Case Details</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest w-32">Severity</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest w-40">Live Status</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Medical Team</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest w-32">Dispatch</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-10 w-48">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <AnimatePresence mode="popLayout">
              {emergencies.length > 0 ? (
                emergencies.map((emg) => (
                  <EmergencyRow 
                    key={emg.id} 
                    emergency={emg} 
                    onAction={onAction}
                    onStatusChange={onStatusChange}
                  />
                ))
              ) : (
                <motion.tr 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white"
                >
                  <td colSpan="7" className="px-6 py-32 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 text-5xl shadow-inner animate-pulse">
                        <span role="img" aria-label="search">🏥</span>
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h3 className="text-xl font-bold text-slate-900 tracking-tighter uppercase mb-1">Clear Horizon</h3>
                        <p className="text-slate-400 font-medium text-xs leading-relaxed uppercase tracking-tighter">
                          No active emergencies match your current filters. Great signal!
                        </p>
                      </div>
                    </div>
                  </td>
                </motion.tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
      
      {/* Table Footer / Bulk Actions Placeholder */}
      <div className="bg-slate-50/50 px-8 py-4 border-t border-slate-100 flex items-center justify-between">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Active Records: <span className="text-indigo-600 ml-1 font-black">{emergencies.length}</span>
        </p>
        <div className="flex gap-3">
           <button className="text-[10px] bg-white border border-slate-200 px-4 py-2 rounded-xl font-black text-slate-500 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-sm transition-all uppercase tracking-widest">
              Export Archive
           </button>
           <button className="text-[10px] bg-white border border-slate-200 px-4 py-2 rounded-xl font-black text-slate-500 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-sm transition-all uppercase tracking-widest">
              Print Metrics
           </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyTable;
