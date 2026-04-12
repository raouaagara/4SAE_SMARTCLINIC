const API_URL = 'http://localhost:8082/api/appointments';

export const createAppointment = async (data) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to create appointment');
  }
  
  return await response.json();
};

export const getAppointments = async () => {
  const response = await fetch(API_URL);
  return await response.json();
};

export const getAppointmentsByPatient = async (patientId) => {
  const response = await fetch(`${API_URL}/patient/${patientId}`);
  return await response.json();
};

export const getAppointmentsByDoctor = async (doctorId) => {
  const response = await fetch(`${API_URL}/doctor/${doctorId}`);
  return await response.json();
};

export const getDoctorAppointmentsByRange = async (doctorId, start, end) => {
  const response = await fetch(
    `${API_URL}/doctor/${doctorId}/range?start=${start}&end=${end}`
  );
  return await response.json();
};

export const updateAppointment = async (id, data) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    throw new Error('Update failed');
  }
  
  return await response.json();
};

export const deleteAppointment = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  
  if (!response.ok) {
    throw new Error('Delete failed');
  }
};
