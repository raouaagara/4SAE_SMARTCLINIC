// mock users database
let users = [
  { id: 'usr-1', username: 'admin', role: 'Admin', name: 'Super Admin' },
  { id: 'usr-2', username: 'drsmith', role: 'Doctor', name: 'Dr. John Smith' },
  { id: 'usr-3', username: 'patient1', role: 'Patient', name: 'Jane Doe' },
];

export const loginUser = async (username, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = users.find(u => u.username === username);
      if (user) {
        resolve(user);
      } else {
        reject(new Error("Invalid credentials"));
      }
    }, 800);
  });
};

export const registerUser = async (data) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if(users.find(u => u.username === data.username)) {
        reject(new Error("Username already taken"));
      } else {
        const newUser = {
          id: `usr-${users.length + 1}`,
          username: data.username,
          role: data.role || 'Patient',
          name: data.name
        };
        users.push(newUser);
        resolve(newUser);
      }
    }, 800);
  });
};

export const loginDoctorByEmail = async (email, password, doctors) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Password is always '123' for testing
      if (password !== '123') {
        reject(new Error("Invalid credentials"));
        return;
      }
      
      // Find doctor by email
      const doctor = doctors.find(d => d.email?.toLowerCase() === email.toLowerCase());
      if (doctor) {
        resolve({
          id: `usr-${doctor.backendId}`,
          username: email,
          role: 'Doctor',
          name: doctor.name,
          email: doctor.email,
          doctorData: doctor
        });
      } else {
        reject(new Error("Doctor not found"));
      }
    }, 800);
  });
};

export const getUsers = async () => {
  return new Promise(resolve => {
    setTimeout(() => resolve([...users]), 500);
  });
};
