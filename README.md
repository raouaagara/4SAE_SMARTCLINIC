# 4SAE SmartClinic — Healthcare Microservices

Projet microservices Spring Boot + React pour la gestion médicale.

## Branches

| Branche | Contenu |
|---------|---------|
| `patient-service` | api-gateway, eureka-server, patient-service, doctor-service, config-server, healthcare-frontend |
| `dossier-medical-service` | dossier-medical-service (MongoDB) |

## Stack technique

- **Backend** : Spring Boot 3.2, Spring Cloud, RabbitMQ, Keycloak
- **Frontend** : React 18, Keycloak JS
- **Bases de données** : MySQL (patient, doctor), MongoDB (dossier médical)
- **Infrastructure** : Docker Compose, Eureka, API Gateway
