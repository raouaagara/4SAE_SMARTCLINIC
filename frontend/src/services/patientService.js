// src/services/patientService.js
// Données enrichies avec des vrais patients tunisiens

let patients = [
  {
    id: 'PAT-001',
    firstName: 'Mohamed',
    lastName: 'Ben Ali',
    name: 'Mohamed Ben Ali',         // compat ancien code
    cin: '12345678',
    email: 'mohamed.benali@gmail.com',
    phone: '+216 55 123 456',
    dob: '1985-04-12',               // compat ancien code
    birthDate: '1985-04-12',
    address: '12 Rue de la Liberté, Tunis',
    gender: 'Male',
    status: 'ACTIVE',
    bg: 'O+',                        // compat ancien code
    bloodType: 'O_POSITIVE',
    doctorId: 'DOC-001',
    allergies: 'Pénicilline, Aspirine',
    antecedents: 'Hypertension artérielle, Diabète type 2',
  },
  {
    id: 'PAT-002',
    firstName: 'Fatima',
    lastName: 'Mansour',
    name: 'Fatima Mansour',
    cin: '87654321',
    email: 'f.mansour@outlook.com',
    phone: '+216 98 765 432',
    dob: '1992-11-23',
    birthDate: '1992-11-23',
    address: '7 Avenue Habib Bourguiba, Sfax',
    gender: 'Female',
    status: 'ACTIVE',
    bg: 'A-',
    bloodType: 'A_NEGATIVE',
    doctorId: 'DOC-002',
    allergies: '',
    antecedents: 'Asthme léger',
  },
  {
    id: 'PAT-003',
    firstName: 'Youssef',
    lastName: 'Trabelsi',
    name: 'Youssef Trabelsi',
    cin: '11223344',
    email: 'y.trabelsi@yahoo.fr',
    phone: '+216 22 334 455',
    dob: '1978-08-05',
    birthDate: '1978-08-05',
    address: '3 Rue Ibn Khaldoun, Sousse',
    gender: 'Male',
    status: 'INACTIVE',
    bg: 'B+',
    bloodType: 'B_POSITIVE',
    doctorId: 'DOC-003',
    allergies: 'Arachides',
    antecedents: 'Dépression majeure',
  },
  {
    id: 'PAT-004',
    firstName: 'Amina',
    lastName: 'Gharbi',
    name: 'Amina Gharbi',
    cin: '55667788',
    email: 'amina.gharbi@gmail.com',
    phone: '+216 71 556 677',
    dob: '2001-03-15',
    birthDate: '2001-03-15',
    address: '18 Rue du Lac, Les Berges du Lac, Tunis',
    gender: 'Female',
    status: 'ACTIVE',
    bg: 'AB+',
    bloodType: 'AB_POSITIVE',
    doctorId: 'DOC-001',
    allergies: '',
    antecedents: '',
  },
  {
    id: 'PAT-005',
    firstName: 'Karim',
    lastName: 'Saidi',
    name: 'Karim Saidi',
    cin: '99887766',
    email: '',
    phone: '+216 94 112 233',
    dob: '1965-07-29',
    birthDate: '1965-07-29',
    address: '55 Avenue de la République, Monastir',
    gender: 'Male',
    status: 'ACTIVE',
    bg: 'O-',
    bloodType: 'O_NEGATIVE',
    doctorId: 'DOC-002',
    allergies: 'Ibuprofène',
    antecedents: 'Insuffisance cardiaque, Hypercholestérolémie',
  },
  {
    id: 'PAT-006',
    firstName: 'Sonia',
    lastName: 'Bouaziz',
    name: 'Sonia Bouaziz',
    cin: '44332211',
    email: 'sonia.b@email.tn',
    phone: '+216 52 441 122',
    dob: '1990-12-01',
    birthDate: '1990-12-01',
    address: '2 Cité El Amel, Nabeul',
    gender: 'Female',
    status: 'ARCHIVED',
    bg: 'A+',
    bloodType: 'A_POSITIVE',
    doctorId: null,
    allergies: '',
    antecedents: 'Grossesse à risque (2022)',
  },
];

// Génère un ID unique
const nextId = () => {
  const nums = patients.map(p => parseInt(p.id.replace('PAT-', ''), 10)).filter(Boolean);
  const max  = nums.length ? Math.max(...nums) : 0;
  return `PAT-${String(max + 1).padStart(3, '0')}`;
};

// Sync "name" et "bg" pour la compatibilité avec l'ancien code
const sync = (p) => ({
  ...p,
  name: `${p.firstName} ${p.lastName}`,
  bg:   { O_POSITIVE:'O+', O_NEGATIVE:'O-', A_POSITIVE:'A+', A_NEGATIVE:'A-',
          B_POSITIVE:'B+', B_NEGATIVE:'B-', AB_POSITIVE:'AB+', AB_NEGATIVE:'AB-' }[p.bloodType] || p.bloodType || '',
  // Normalise status (ACTIVE → Active pour la compat Badge ancien)
  statusLabel: { ACTIVE:'Active', INACTIVE:'Inactive', ARCHIVED:'Archived' }[p.status] || p.status,
});

export const getPatients = async () =>
  new Promise(r => setTimeout(() => r(patients.map(sync)), 400));

export const getPatientById = async (id) =>
  new Promise(r => setTimeout(() => r(patients.map(sync).find(p => p.id === id)), 300));

export const createPatient = async (data) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (patients.find(p => p.cin === data.cin)) {
        return reject(new Error('Un patient avec ce CIN existe déjà.'));
      }
      const newPatient = { ...data, id: nextId() };
      patients.push(newPatient);
      resolve(sync(newPatient));
    }, 500);
  });

export const updatePatient = async (id, data) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      const idx = patients.findIndex(p => p.id === id);
      if (idx === -1) return reject(new Error('Patient introuvable.'));
      patients[idx] = { ...patients[idx], ...data };
      resolve(sync(patients[idx]));
    }, 500);
  });

export const deletePatient = async (id) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      const idx = patients.findIndex(p => p.id === id);
      if (idx === -1) return reject(new Error('Patient introuvable.'));
      patients.splice(idx, 1);
      resolve(true);
    }, 400);
  });