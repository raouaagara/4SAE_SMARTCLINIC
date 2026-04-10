// src/keycloak.js
import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:8180',
  realm: 'healthcare',
  clientId: 'healthcare-frontend',
});

export default keycloak;
