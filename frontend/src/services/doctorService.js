// src/services/doctorService.js
// Données enrichies — champs firstName/lastName pour la compatibilité nouvelle template

let doctors = [
  {
    id: 'DOC-001',
    firstName: 'John',
    lastName: 'Smith',
    name: 'Dr. John Smith',
    specialty: 'Cardiology',
    speciality: 'Cardiology',     // compat nouvelle template (typo)
    available: true,
    phone: '+216 71 100 111',
    email: 'j.smith@clinique.tn',
  },
  {
    id: 'DOC-002',
    firstName: 'Sarah',
    lastName: 'Lee',
    name: 'Dr. Sarah Lee',
    specialty: 'Pédiatrie',
    speciality: 'Pédiatrie',
    available: true,
    phone: '+216 71 200 222',
    email: 's.lee@clinique.tn',
  },
  {
    id: 'DOC-003',
    firstName: 'Mike',
    lastName: 'Johnson',
    name: 'Dr. Mike Johnson',
    specialty: 'Chirurgie générale',
    speciality: 'Chirurgie générale',
    available: false,
    phone: '+216 71 300 333',
    email: 'm.johnson@clinique.tn',
  },
  {
    id: 'DOC-004',
    firstName: 'Leila',
    lastName: 'Chaabane',
    name: 'Dr. Leila Chaabane',
    specialty: 'Neurologie',
    speciality: 'Neurologie',
    available: true,
    phone: '+216 71 400 444',
    email: 'l.chaabane@clinique.tn',
  },
];

export const getDoctors = async () =>
  new Promise(r => setTimeout(() => r([...doctors]), 400));

export const getDoctorById = async (id) =>
  new Promise(r => setTimeout(() => r(doctors.find(d => d.id === id)), 300));