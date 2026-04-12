import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import KPISection from '../components/emergencies/KPISection';
import EmergencyFilters from '../components/emergencies/EmergencyFilters';
import EmergencyTable from '../components/emergencies/EmergencyTable';
import EmergencyModal from '../components/emergencies/EmergencyModal';
import DeleteConfirmationDialog from '../components/emergencies/DeleteConfirmationDialog';
import { useNotification } from '../context/NotificationContext';
import { getEmergencies, updateEmergency, archiveEmergency } from '../services/emergencyService';

const MOCK_DOCTORS = [
  { id: 'DOC-001', name: 'Dr. John Smith', specialty: 'Cardiology', available: true },
  { id: 'DOC-002', name: 'Dr. Sarah Lee', specialty: 'General Medicine', available: true },
  { id: 'DOC-003', name: 'Dr. Mike Ross', specialty: 'Traumatology', available: false },
  { id: 'DOC-004', name: 'Dr. Harvey Specter', specialty: 'Neurology', available: true }
];

const MOCK_AMBULANCES = [
  { id: 'AMB-101', vehicleNumber: 'Ambulance-Alpha', plates: 'MED-1234', status: 'Available', baseStation: 'Central Hub' },
  { id: 'AMB-102', vehicleNumber: 'Ambulance-Beta', plates: 'MED-9876', status: 'Busy', baseStation: 'Central Hub' },
  { id: 'AMB-103', vehicleNumber: 'Ambulance-Gamma', plates: 'MED-4567', status: 'Available', baseStation: 'North Station' }
];

const EmergencyList = () => {
  const { addNotification } = useNotification();
  const navigate = useNavigate();
  
  // States
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    searchTerm: '',
    status: '',
    severity: '',
    doctorId: '',
    delayedOnly: false
  });
  
  const [modal, setModal] = useState({ open: false, type: null, data: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, data: null });

  // --- Fetch Data ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getEmergencies();
      setEmergencies(data);
    } catch (err) {
      addNotification("Failed to load emergencies", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Logic ---

  const stats = useMemo(() => {
    return {
      total: emergencies.length,
      critical: emergencies.filter(e => e.severity === 'Critical' && e.status !== 'TREATED').length,
      delayed: emergencies.filter(e => e.status === 'WAITING' && (Date.now() - new Date(e.date).getTime() > 1800000)).length,
      treated: emergencies.filter(e => e.status === 'TREATED').length
    };
  }, [emergencies]);

  const filteredData = useMemo(() => {
    return emergencies.filter(e => {
      const matchesSearch = e.patient.toLowerCase().includes(filters.searchTerm.toLowerCase()) || 
                            e.id.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
                            e.description.toLowerCase().includes(filters.searchTerm.toLowerCase());
      const matchesStatus = filters.status ? e.status === filters.status : true;
      const matchesSeverity = filters.severity ? e.severity === filters.severity : true;
      const matchesDoctor = filters.doctorId ? e.doctorId === filters.doctorId : true;
      const matchesDelayed = filters.delayedOnly ? (e.status === 'WAITING' && (Date.now() - new Date(e.date).getTime() > 1800000)) : true;
      
      return matchesSearch && matchesStatus && matchesSeverity && matchesDoctor && matchesDelayed;
    });
  }, [emergencies, filters]);

  // --- Handlers ---

  const handleAction = (type, data) => {
    if (type === 'DELETE') {
      setDeleteDialog({ open: true, data });
    } else {
      setModal({ open: true, type, data });
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateEmergency(id, { status: newStatus });
      addNotification(`Emergency status updated to ${newStatus}`, 'success');
      fetchData();
    } catch (err) {
      addNotification("Failed to update status", "error");
    }
  };

  const handleSaveModal = async (type, updatedData, notify) => {
    try {
      await updateEmergency(updatedData.id, updatedData);
      
      if (notify) {
        addNotification(`🔔 Personnel alerted for Emergency #${updatedData.id.split('-')[1]}`, 'info');
      }
      
      addNotification('Changes saved successfully', 'success');
      setModal({ open: false, type: null, data: null });
      fetchData();
    } catch (err) {
      addNotification("Failed to save changes", "error");
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const id = deleteDialog.data.id;
      await archiveEmergency(id);
      addNotification(`Emergency has been archived`, 'warning');
      setDeleteDialog({ open: false, data: null });
      fetchData();
    } catch (err) {
      addNotification("Failed to archive emergency", "error");
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Emergency <span className="text-blue-600">Operations</span></h1>
          <p className="text-slate-500 font-medium mt-1">Real-time emergency management and resource dispatch center.</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
            onClick={() => navigate('/admin/emergencies/new')}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
           >
              <span>+ New Emergency</span>
           </button>
        </div>
      </div>

      {/* KPI Section */}
      <KPISection stats={stats} />

      {/* Main Content Area */}
      <div className="space-y-6">
        <EmergencyFilters 
          filters={filters} 
          setFilters={setFilters} 
          doctors={MOCK_DOCTORS}
          onReset={() => setFilters({ searchTerm: '', status: '', severity: '', doctorId: '', delayedOnly: false })}
        />

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-3xl blur opacity-5 group-hover:opacity-10 transition duration-1000 group-hover:duration-200"></div>
          {loading ? (
             <div className="h-64 bg-white flex items-center justify-center rounded-3xl border border-slate-100 italic text-slate-400">
                Synchronizing emergency records...
             </div>
          ) : (
            <EmergencyTable 
              emergencies={filteredData} 
              onAction={handleAction}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>
      </div>

      {/* Modals & Dialogs */}
      <EmergencyModal 
        isOpen={modal.open} 
        onClose={() => setModal({ open: false, type: null, data: null })}
        type={modal.type}
        data={modal.data}
        doctors={MOCK_DOCTORS}
        ambulances={MOCK_AMBULANCES}
        onSave={handleSaveModal}
      />

      <DeleteConfirmationDialog 
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, data: null })}
        onConfirm={handleConfirmDelete}
        itemTitle={deleteDialog.data?.patient}
      />
      
      {/* Helpful Legend */}
      <div className="flex flex-wrap items-center gap-6 px-4 py-3 bg-white border border-slate-100 rounded-2xl text-[10px] font-black uppercase text-slate-400 tracking-widest">
         <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div>
            Critical Intervention
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
            SLA Delayed (>30m)
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
            Treated / Discharged
         </div>
      </div>
    </div>
  );
};

export default EmergencyList;
