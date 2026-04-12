const STORAGE_KEY = 'smartclinic_ambulances';

const INITIAL_AMBULANCES = [
  { id: 'AMB-101', plates: 'MED-1234', status: 'Available', lastLocation: 'Central Hospital Hub' },
  { id: 'AMB-102', plates: 'MED-9876', status: 'Busy', lastLocation: 'Route 66, Mile 4' },
  { id: 'AMB-103', plates: 'MED-4567', status: 'Available', lastLocation: 'North Clinic Station' },
];

const getStoredAmbulances = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_AMBULANCES));
    return INITIAL_AMBULANCES;
  }
  return JSON.parse(stored);
};

const saveStoredAmbulances = (ambr) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ambr));
};

export const getAmbulances = async () => {
  return new Promise(resolve => setTimeout(() => resolve(getStoredAmbulances()), 400));
};

export const updateAmbulanceStatus = async (id, status) => {
  return new Promise(resolve => setTimeout(() => {
    const ambr = getStoredAmbulances();
    const idx = ambr.findIndex(a => a.id === id);
    if(idx !== -1) {
      ambr[idx].status = status;
      saveStoredAmbulances(ambr);
      resolve(ambr[idx]);
    } else {
      resolve(null);
    }
  }, 500));
};
