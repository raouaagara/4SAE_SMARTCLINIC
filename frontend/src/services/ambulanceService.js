let ambulances = [
  { id: 'AMB-101', plates: 'MED-1234', status: 'Available', lastLocation: 'Central Hospital Hub' },
  { id: 'AMB-102', plates: 'MED-9876', status: 'Busy', lastLocation: 'Route 66, Mile 4' },
  { id: 'AMB-103', plates: 'MED-4567', status: 'Available', lastLocation: 'North Clinic Station' },
];

export const getAmbulances = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...ambulances]), 400));
};

export const updateAmbulanceStatus = async (id, status) => {
  return new Promise(resolve => setTimeout(() => {
    const idx = ambulances.findIndex(a => a.id === id);
    if(idx !== -1) {
      ambulances[idx].status = status;
      resolve(ambulances[idx]);
    }
  }, 500));
};
