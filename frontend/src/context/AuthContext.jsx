import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  const isAdmin   = user?.role === 'Admin';
  const isDoctor  = user?.role === 'Doctor';
  const isPatient = user?.role === 'Patient';

  return (
    <AuthContext.Provider value={{
      user,
      initialized: true,
      authenticated: !!user,
      login, logout,
      isAdmin, isDoctor, isPatient,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
