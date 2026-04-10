// src/context/AuthContext.js
import React, { createContext, useContext } from 'react';
import { useKeycloak } from '@react-keycloak/web';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { keycloak, initialized } = useKeycloak();

  const roles = keycloak?.realmAccess?.roles || [];

  const isAdmin   = roles.includes('admin');
  const isDoctor  = roles.includes('doctor');
  const isPatient = roles.includes('patient');

  const user = {
    id:       keycloak?.subject,
    name:     keycloak?.tokenParsed?.name || keycloak?.tokenParsed?.preferred_username,
    email:    keycloak?.tokenParsed?.email,
    roles,
    isAdmin,
    isDoctor,
    isPatient,
  };

  const login    = () => keycloak.login();
  const logout   = () => keycloak.logout({ redirectUri: window.location.origin });
  const register = () => keycloak.register({ redirectUri: window.location.origin });

  return (
    <AuthContext.Provider value={{
      keycloak, initialized, user,
      login, logout, register,
      isAdmin, isDoctor, isPatient,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);