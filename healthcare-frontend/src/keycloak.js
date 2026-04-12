import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:8180',
  realm: 'healthcare',
  clientId: 'healthcare-frontend',
});

export const keycloakInitPromise = keycloak.init({
  onLoad: 'check-sso',
  checkLoginIframe: false,
  pkceMethod: 'S256',
}).then((auth) => {
  console.log('[Keycloak] init success — authenticated:', auth);
  return auth;
}).catch((err) => {
  console.error('[Keycloak] init FAILED:', err);
});

export default keycloak;
