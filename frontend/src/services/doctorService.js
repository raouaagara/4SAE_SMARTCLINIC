const STORAGE_KEY = 'smartclinic_doctors';

const INITIAL_DOCTORS = [
  { id: 'DOC-001', name: 'Dr. John Smith', specialty: 'Cardiology', available: true, phone: '555-1011' },
  { id: 'DOC-002', name: 'Dr. Sarah Lee', specialty: 'Pediatrics', available: true, phone: '555-2022' },
  { id: 'DOC-003', name: 'Dr. Mike Johnson', specialty: 'General Surgery', available: false, phone: '555-3033' },
];

const getStoredDoctors = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DOCTORS));
    return INITIAL_DOCTORS;
  }
  return JSON.parse(stored);
};

const saveStoredDoctors = (docs) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
};

export const getDoctors = async () => {
  return new Promise(resolve => setTimeout(() => resolve(getStoredDoctors()), 500));
};

export const getDoctorById = async (id) => {
  return new Promise(resolve => setTimeout(() => resolve(getStoredDoctors().find(d => d.id === id)), 400));
};

export const updateDoctorAvailability = async (id, available) => {
  return new Promise(resolve => setTimeout(() => {
    const docs = getStoredDoctors();
    const idx = docs.findIndex(d => d.id === id);
    if(idx !== -1) {
      docs[idx].available = available;
      saveStoredDoctors(docs);
      resolve(docs[idx]);
    } else {
      resolve(null);
    }
  }, 500));
};
