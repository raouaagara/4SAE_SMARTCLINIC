import React, { createContext, useContext, useState, useEffect } from 'react';
import keycloak, { keycloakInitPromise } from '../keycloak';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    keycloakInitPromise
      .then((auth) => {
        setAuthenticated(auth);
        setReady(true);
      })
      .catch(() => setReady(true));

    keycloak.onAuthSuccess = () => setAuthenticated(true);
    keycloak.onAuthLogout  = () => setAuthenticated(false);
  }, []);

  const roles     = keycloak?.realmAccess?.roles || [];
  const isAdmin   = roles.includes('admin');
  const isDoctor  = roles.includes('doctor');
  const isPatient = roles.includes('patient');

  const user = authenticated ? {
    id:       keycloak.subject,
    name:     keycloak.tokenParsed?.name || keycloak.tokenParsed?.preferred_username,
    email:    keycloak.tokenParsed?.email,
    roles,
    isAdmin,
    isDoctor,
    isPatient,
  } : null;

  const login    = () => {
    console.log('[Auth] login clicked — ready:', ready, '| authenticated:', keycloak.authenticated);
    keycloak.login();
  };
  const logout   = () => keycloak.logout({ redirectUri: window.location.origin });
  const register = () => keycloak.register({ redirectUri: window.location.origin });

  return (
    <AuthContext.Provider value={{
      keycloak,
      initialized: ready,
      authenticated,
      user,
      login, logout, register,
      isAdmin, isDoctor, isPatient,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
