import { updateDoctorAvailability } from './doctorService';
import { updateAmbulanceStatus } from './ambulanceService';

// --- LOCAL PERSISTENCE MOCK ---
const STORAGE_KEY = 'smartclinic_emergencies';

const INITIAL_EMERGENCIES = [
  { 
    id: 'EMG-1024', 
    patient: 'Zinedine Zidane', 
    severity: 'Critical', 
    status: 'WAITING', 
    doctor: '', 
    doctorId: null,
    ambulance: '', 
    ambulanceId: null,
    date: new Date(Date.now() - 45 * 60000).toISOString(),
    description: 'Severe respiratory distress, patient history of asthma. Requires immediate ventilation.',
    history: [{ timestamp: new Date(Date.now() - 45 * 60000).toISOString(), comment: 'Emergency declared', author: 'System' }],
    archived: false
  },
  { 
    id: 'EMG-1025', 
    patient: 'Kylian Mbappe', 
    severity: 'Medium', 
    status: 'IN_PROGRESS', 
    doctor: 'Dr. John Smith', 
    doctorId: 'DOC-001',
    ambulance: 'MED-1234', 
    ambulanceId: 'AMB-101',
    date: new Date(Date.now() - 120 * 60000).toISOString(),
    description: 'Right leg muscle tear, acute pain management started.',
    history: [
      { timestamp: new Date(Date.now() - 120 * 60000).toISOString(), comment: 'Emergency declared', author: 'System' },
      { timestamp: new Date(Date.now() - 90 * 60000).toISOString(), comment: 'Dr. John Smith assigned', author: 'Admin' }
    ],
    archived: false
  },
  { 
    id: 'EMG-1026', 
    patient: 'Neymar Jr', 
    severity: 'High', 
    status: 'WAITING', 
    doctor: '', 
    doctorId: null,
    ambulance: '', 
    ambulanceId: null,
    date: new Date(Date.now() - 10 * 60000).toISOString(), 
    description: 'Lower back injury, needs MRI evaluation.',
    history: [{ timestamp: new Date(Date.now() - 10 * 60000).toISOString(), comment: 'Emergency declared', author: 'System' }],
    archived: false
  },
  { 
    id: 'EMG-1027', 
    patient: 'Luka Modric', 
    severity: 'Low', 
    status: 'TREATED', 
    doctor: 'Dr. Sarah Lee', 
    doctorId: 'DOC-002',
    ambulance: 'MED-4567', 
    ambulanceId: 'AMB-103',
    date: new Date(Date.now() - 300 * 60000).toISOString(),
    description: 'Minor laceration on forehead, stitched and discharged.',
    history: [
      { timestamp: new Date(Date.now() - 300 * 60000).toISOString(), comment: 'Emergency declared', author: 'System' },
      { timestamp: new Date(Date.now() - 60 * 60000).toISOString(), comment: 'Status changed to TREATED', author: 'Dr. Sarah Lee' }
    ],
    archived: false
  }
];

// Helper to interact with LocalStorage
const getStoredEmgs = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_EMERGENCIES));
        return INITIAL_EMERGENCIES;
    }
    return JSON.parse(stored);
};

const saveStoredEmgs = (emgs) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(emgs));
};

export const getEmergencies = async (user = null) => {
  try {
    let allEmgs = getStoredEmgs();
    let activeEmgs = allEmgs.filter(e => !e.archived);
    
    if (user) {
      if (user.role === 'Doctor') {
        activeEmgs = activeEmgs.filter(e => e.doctor === user.name);
      } else if (user.role === 'Patient') {
        activeEmgs = activeEmgs.filter(e => e.patient === user.name);
      }
    }
    
    return activeEmgs;
  } catch (error) {
    throw new Error('Failed to fetch active emergencies');
  }
};

export const getArchivedEmergencies = async () => {
  try {
    let allEmgs = getStoredEmgs();
    return allEmgs.filter(e => e.archived);
  } catch (error) {
    throw new Error('Failed to fetch archived emergencies');
  }
};

export const getEmergencyById = async (id) => {
  try {
    const allEmgs = getStoredEmgs();
    return allEmgs.find(e => e.id === id);
  } catch (error) {
    throw new Error(`Failed to fetch emergency ID ${id}`);
  }
}

export const createEmergency = async (emgData) => {
  try {
    const allEmgs = getStoredEmgs();
    const newId = `EMG-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const payload = { 
      ...emgData, 
      id: newId,
      status: 'WAITING', 
      date: new Date().toISOString(),
      archived: false,
      autoAssigned: false,
      doctor: emgData.doctor || '',
      doctorId: emgData.doctorId || null,
      ambulance: emgData.ambulance || '',
      ambulanceId: emgData.ambulanceId || null,
      notes: '',
      history: [
        { timestamp: new Date().toISOString(), comment: 'Emergency declared', author: emgData.author || 'System' }
      ]
    };
    
    const updatedEmgs = [payload, ...allEmgs];
    saveStoredEmgs(updatedEmgs);

    // Side effect: Mark doctor and ambulance as busy
    if (payload.doctorId) updateDoctorAvailability(payload.doctorId, false);
    if (payload.ambulanceId) updateAmbulanceStatus(payload.ambulanceId, 'Busy');

    return payload;
  } catch (error) {
    throw new Error('Failed to create new emergency');
  }
};

export const updateEmergency = async (id, updateData) => {
  try {
    const allEmgs = getStoredEmgs();
    const index = allEmgs.findIndex(e => e.id === id);
    if (index === -1) throw new Error("Not found");

    const oldEntry = allEmgs[index];
    let newHistory = [...(oldEntry.history || [])];
    const timestamp = new Date().toISOString();

    if (oldEntry.status !== updateData.status && updateData.status) {
      newHistory.push({ timestamp, comment: `Status changed from ${oldEntry.status} to ${updateData.status}`, author: 'Admin' });
    }
    if (oldEntry.severity !== updateData.severity && updateData.severity) {
      newHistory.push({ timestamp, comment: `Severity upgraded to ${updateData.severity}`, author: 'Admin' });
    }
    if (updateData.doctor && oldEntry.doctor !== updateData.doctor) {
      newHistory.push({ timestamp, comment: `Reassigned to ${updateData.doctor}`, author: 'Admin' });
    }

    const payload = { ...oldEntry, ...updateData, history: newHistory };
    allEmgs[index] = payload;
    saveStoredEmgs(allEmgs);

    // Side effect: Handle assignment and release
    if (updateData.doctorId && updateData.doctorId !== oldEntry.doctorId) {
      updateDoctorAvailability(updateData.doctorId, false);
      // Optional: Release old doctor if needed?
    }
    if (updateData.ambulanceId && updateData.ambulanceId !== oldEntry.ambulanceId) {
      updateAmbulanceStatus(updateData.ambulanceId, 'Busy');
    }

    // Release if treated
    if (updateData.status === 'TREATED' && oldEntry.status !== 'TREATED') {
      if (payload.doctorId) updateDoctorAvailability(payload.doctorId, true);
      if (payload.ambulanceId) updateAmbulanceStatus(payload.ambulanceId, 'Available');
    }

    return payload;
  } catch (error) {
    throw new Error(`Failed to update emergency ID ${id}`);
  }
};

export const archiveEmergency = async (id) => {
  try {
    const allEmgs = getStoredEmgs();
    const emgToArchive = allEmgs.find(e => e.id === id);
    const updated = allEmgs.map(e => e.id === id ? { ...e, archived: true } : e);
    saveStoredEmgs(updated);

    // Side effect: Release resources on archive if they were busy
    if (emgToArchive && emgToArchive.status !== 'TREATED') {
        if (emgToArchive.doctorId) updateDoctorAvailability(emgToArchive.doctorId, true);
        if (emgToArchive.ambulanceId) updateAmbulanceStatus(emgToArchive.ambulanceId, 'Available');
    }

    return true;
  } catch (error) {
    throw new Error(`Failed to archive emergency ID ${id}`);
  }
};

export const restoreEmergency = async (id) => {
  try {
    const allEmgs = getStoredEmgs();
    const updated = allEmgs.map(e => e.id === id ? { ...e, archived: false } : e);
    saveStoredEmgs(updated);
    return true;
  } catch (error) {
    throw new Error(`Failed to restore emergency ID ${id}`);
  }
};

export const addEmergencyNote = async (id, newNote) => {
  try {
    const allEmgs = getStoredEmgs();
    const updated = allEmgs.map(e => {
        if (e.id === id) {
            const hist = [...(e.history || []), { timestamp: new Date().toISOString(), comment: newNote, author: 'Medical Staff' }];
            return { ...e, history: hist };
        }
        return e;
    });
    saveStoredEmgs(updated);
    return true;
  } catch (error) {
    throw new Error(`Failed to add note to emergency ID ${id}`);
  }
}
