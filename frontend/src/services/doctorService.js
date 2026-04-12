let doctors = [
  { id: 'DOC-001', name: 'Dr. John Smith', specialty: 'Cardiology', available: true, phone: '555-1011' },
  { id: 'DOC-002', name: 'Dr. Sarah Lee', specialty: 'Pediatrics', available: true, phone: '555-2022' },
  { id: 'DOC-003', name: 'Dr. Mike Johnson', specialty: 'General Surgery', available: false, phone: '555-3033' },
];

export const getDoctors = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...doctors]), 500));
};

export const getDoctorById = async (id) => {
  return new Promise(resolve => setTimeout(() => resolve(doctors.find(d => d.id === id)), 400));
};
