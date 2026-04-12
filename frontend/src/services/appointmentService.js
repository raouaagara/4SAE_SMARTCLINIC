let appointments = [
  { id: 'APT-001', patientName: 'Jane Doe', doctorName: 'Dr. John Smith', datetime: '2026-04-10T10:00', status: 'Confirmed' },
  { id: 'APT-002', patientName: 'Sam Taylor', doctorName: 'Dr. Sarah Lee', datetime: '2026-04-12T14:30', status: 'Pending' }
];

export const getAppointments = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...appointments]), 400));
};

export const bookAppointment = async (data) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const newAppt = { ...data, id: `APT-00${appointments.length + 1}`, status: 'Pending' };
      appointments.push(newAppt);
      resolve(newAppt);
    }, 600);
  });
};
