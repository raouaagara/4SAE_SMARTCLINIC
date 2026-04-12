import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTrashAlt, FaExclamationTriangle, FaTimes } from 'react-icons/fa';

const DeleteConfirmationDialog = ({ isOpen, onClose, onConfirm, itemTitle }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />

        {/* Dialog Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 10 }}
          className="relative bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-full max-w-sm overflow-hidden border border-slate-100"
        >
          <div className="p-10">
            <div className="flex items-center justify-center w-16 h-16 bg-rose-50 text-rose-500 rounded-3xl mx-auto mb-6 shadow-inner">
              <FaExclamationTriangle className="text-2xl animate-pulse" />
            </div>
            
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tighter uppercase">Confirm Archive</h3>
              <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest leading-relaxed">
                Are you sure you want to archive 
                <span className="text-rose-600 px-1 font-black">"{itemTitle}"</span>?
                This record will be moved to permanent history records.
              </p>
            </div>
          </div>

          <div className="bg-slate-50/50 p-6 px-10 flex items-center justify-center gap-3 border-t border-slate-100">
            <button 
              onClick={onClose}
              className="flex-1 px-4 py-3.5 rounded-2xl text-[10px] font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all uppercase tracking-widest"
            >
              Negative
            </button>
            <button 
              onClick={onConfirm}
              className="flex-1 px-4 py-3.5 rounded-2xl text-[10px] font-black bg-rose-600 text-white hover:bg-rose-700 shadow-xl shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
            >
              <FaTrashAlt className="text-[10px]" />
              Confirm
            </button>
          </div>
          
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-500 transition-colors"
          >
            <FaTimes />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DeleteConfirmationDialog;
