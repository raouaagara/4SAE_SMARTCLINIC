const API_URL = 'http://localhost:8081/api/users';

export const loginUser = async (email, password) => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (!response.ok) {
    throw new Error('Invalid credentials');
  }
  
  const user = await response.json();
  return {
    id: user.id,
    username: user.email,
    role: user.role === 'DOCTOR' ? 'Doctor' : 'Patient',
    name: user.name
  };
};

export const registerUser = async (data) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: data.email,
      password: data.password,
      name: data.name,
      role: data.role || 'PATIENT'
    })
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Registration failed');
  }
  
  const user = await response.json();
  return {
    id: user.id,
    username: user.email,
    role: user.role === 'DOCTOR' ? 'Doctor' : 'Patient',
    name: user.name
  };
};

export const getUsers = async () => {
  const response = await fetch(API_URL);
  const users = await response.json();
  return users.map(u => ({
    id: u.id,
    username: u.email,
    role: u.role === 'DOCTOR' ? 'Doctor' : 'Patient',
    name: u.name,
    email: u.email
  }));
};

export const updateUser = async (id, data) => {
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

export const deleteUser = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  
  if (!response.ok) {
    throw new Error('Delete failed');
  }
};
