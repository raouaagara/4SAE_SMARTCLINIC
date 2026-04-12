let patients = [
  { id: 'PAT-001', name: 'Jane Doe', dob: '1985-04-12', gender: 'Female', phone: '555-0192', status: 'Active', bg: 'O+' },
  { id: 'PAT-002', name: 'Sam Taylor', dob: '1992-11-23', gender: 'Male', phone: '555-3841', status: 'Active', bg: 'A-' },
  { id: 'PAT-003', name: 'John Doe', dob: '1978-08-05', gender: 'Male', phone: '555-8822', status: 'Inactive', bg: 'B+' },
];

export const getPatients = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...patients]), 500));
};

export const getPatientById = async (id) => {
  return new Promise(resolve => setTimeout(() => resolve(patients.find(p => p.id === id)), 400));
};

export const createPatient = async (data) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const newPatient = { ...data, id: `PAT-00${patients.length + 1}` };
      patients.push(newPatient);
      resolve(newPatient);
    }, 600);
  });
};
