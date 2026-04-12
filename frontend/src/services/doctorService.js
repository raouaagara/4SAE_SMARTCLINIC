import apiClient from './apiClient';

const fallbackDoctors = [
  { id: 'DOC-001', backendId: 1, name: 'Dr. John Smith', specialty: 'Cardiology', available: true, phone: '555-1011' },
  { id: 'DOC-002', backendId: 2, name: 'Dr. Sarah Lee', specialty: 'Pediatrics', available: true, phone: '555-2022' },
  { id: 'DOC-003', backendId: 3, name: 'Dr. Mike Johnson', specialty: 'General Surgery', available: false, phone: '555-3033' }
];

const normalizeDoctor = (medecin) => {
  const firstName = (medecin?.prenom || '').trim();
  const lastName = (medecin?.nom || '').trim();
  const fullName = `${firstName} ${lastName}`.trim();
  const status = (medecin?.statut || '').toUpperCase();
  const available = medecin?.actif === true || status === 'ACTIF' || status === 'DISPONIBLE';

  return {
    id: `DOC-${String(medecin.id).padStart(3, '0')}`,
    backendId: medecin.id,
    name: fullName ? `Dr. ${fullName}` : `Dr. ${medecin?.matricule || 'Unknown'}`,
    nom: medecin?.nom || '',
    prenom: medecin?.prenom || '',
    matricule: medecin?.matricule || '',
    specialty: medecin?.specialite || 'Generaliste',
    specialite: medecin?.specialite || '',
    email: medecin?.email || '',
    telephone: medecin?.telephone || '',
    licence: medecin?.licence || '',
    bio: medecin?.bio || '',
    adresse: medecin?.adresse || '',
    codePostal: medecin?.codePostal || '',
    ville: medecin?.ville || '',
    pays: medecin?.pays || '',
    tauxHoraire: medecin?.tauxHoraire ?? '',
    available,
    phone: medecin?.telephone || 'N/A',
    status: medecin?.statut || ''
  };
};

const extractBackendId = (id) => {
  if (typeof id === 'number') return id;
  if (typeof id !== 'string') return null;

  const prefixed = id.match(/^DOC-(\d+)$/i);
  if (prefixed) return Number(prefixed[1]);

  if (/^\d+$/.test(id)) return Number(id);
  return null;
};

const buildDoctorPayload = (doctorData) => {
  const normalizedRateRaw =
    doctorData.tauxHoraire === null || doctorData.tauxHoraire === undefined
      ? ''
      : String(doctorData.tauxHoraire).trim().replace(',', '.');

  const normalizedRate =
    normalizedRateRaw !== '' && !Number.isNaN(Number(normalizedRateRaw))
      ? Number(normalizedRateRaw)
      : null;

  return {
    nom: doctorData.nom,
    prenom: doctorData.prenom,
    matricule: doctorData.matricule,
    specialite: doctorData.specialite,
    email: doctorData.email,
    telephone: doctorData.telephone,
    licence: doctorData.licence || null,
    bio: doctorData.bio || null,
    adresse: doctorData.adresse || null,
    codePostal: doctorData.codePostal || null,
    ville: doctorData.ville || null,
    pays: doctorData.pays || null,
    tauxHoraire: normalizedRate
  };
};

export const getDoctors = async () => {
  try {
    const response = await apiClient.get('/api/medecins', {
      params: { page: 0, size: 200 }
    });

    const rows = Array.isArray(response.data?.content)
      ? response.data.content
      : Array.isArray(response.data)
        ? response.data
        : [];

    return rows.map(normalizeDoctor);
  } catch (error) {
    console.warn('Unable to load doctors from backend, using fallback data.', error);
    return [...fallbackDoctors];
  }
};

export const getDoctorById = async (id) => {
  const backendId = extractBackendId(id);

  if (backendId === null) {
    const local = fallbackDoctors.find(d => d.id === id);
    return local || null;
  }

  try {
    const response = await apiClient.get(`/api/medecins/${backendId}`);
    return normalizeDoctor(response.data);
  } catch (error) {
    console.warn(`Unable to load doctor ${id} from backend, using fallback data.`, error);
    const local = fallbackDoctors.find(d => d.id === `DOC-${String(backendId).padStart(3, '0')}`);
    return local || null;
  }
};

export const createDoctor = async (doctorData) => {
  const response = await apiClient.post('/api/medecins', buildDoctorPayload(doctorData));
  return normalizeDoctor(response.data);
};

export const updateDoctor = async (id, doctorData) => {
  const backendId = extractBackendId(id);
  if (backendId === null) {
    throw new Error(`Invalid doctor id: ${id}`);
  }

  const response = await apiClient.put(`/api/medecins/${backendId}`, buildDoctorPayload(doctorData));
  return normalizeDoctor(response.data);
};

export const deleteDoctor = async (id) => {
  const backendId = extractBackendId(id);
  if (backendId === null) {
    throw new Error(`Invalid doctor id: ${id}`);
  }

  const response = await apiClient.delete(`/api/medecins/${backendId}`);
  return response.data;
};

export const getChargeById = async (id) => {
  const backendId = extractBackendId(id);
  if (backendId === null) {
    throw new Error(`Invalid doctor id: ${id}`);
  }

  try {
    const response = await apiClient.get(`/api/medecins/${backendId}/charge`);
    return response.data;
  } catch (error) {
    console.warn(`Unable to load charge for doctor ${id} from backend.`, error);
    return null;
  }
};

export const getAllCharges = async () => {
  try {
    const response = await apiClient.get('/api/medecins/charges/tous');
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.warn('Unable to load charges from backend.', error);
    return [];
  }
};
