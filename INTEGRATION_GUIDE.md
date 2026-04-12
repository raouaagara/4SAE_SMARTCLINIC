# Architecture Microservices - 4SAE SMARTCLINIC

## 📋 Overview - État actuel du projet

### Services identifiés:

```
Eureka Server (Service Discovery)    → Port 8761
├── ms-medecins                       → Port 8081
├── ms-patient                        → Port 8081 (Docker)
├── Urgence (Emergency)               → Port 8089
├── auth-service                      → (À déterminer)
├── appointment-service               → (À déterminer)
└── dossier-medical-service           → (À déterminer)

API Gateway                           → Port 8083
Frontend                              → Port 3000
Config Server                         → Port 8888
```

---

## 🔌 Communication Inter-Microservices

### Approches identifiées:

#### 1. **Service-to-Service (Feign Clients)**
- Direct HTTP calls entre services
- Utilisé par: Urgence service (MedecinClient, PatientClient)
- Configuration à vérifier/compléter

#### 2. **Message Queue (RabbitMQ)**
- Asynchrone via RabbitMQ
- EmergencyPublisher utilisé dans Urgence service
- À intégrer dans d'autres services

#### 3. **API Gateway (Spring Cloud Gateway)**
- Routage centralisé
- Point d'entrée unique pour le frontend
- À configurer pour tous les services

---

## 📝 Points d'Intégration Prioritaires

### À FAIRE:

1. **Vérifier configuration ports des services manquants:**
   - [ ] auth-service → quel port?
   - [ ] appointment-service → quel port?
   - [ ] dossier-medical-service → quel port?

2. **API Gateway - Routes:**
   - [ ] /api/patients/** → ms-patient
   - [ ] /api/medecins/** → ms-medecins
   - [ ] /api/urgences/** → Urgence
   - [ ] /api/appointments/** → appointment-service
   - [ ] /api/dossiers/** → dossier-medical-service

3. **Feign Clients - Vérifier/Ajouter:**
   - EmergencyClient dans ms-medecins et ms-patient
   - AppointmentClient partout où nécessaire
   - DossierMedicalClient

4. **RabbitMQ Configuration:**
   - Queues à créer
   - Consumers à implémenter
   - Subscribers à tous les services

5. **Database Configuration:**
   - [ ] Configuration locale (localhost)
   - [ ] Configuration Docker (services names)

---

## 🚀 Étapes d'intégration recommandées:

### Phase 1: Infrastructure de base
1. Vérifier que tous les services s'enregistrent à Eureka
2. Configurer l'API Gateway pour router tous les services
3. Tester la découverte de services (Eureka UI)

### Phase 2: Communication synchrone
1. Ajouter Feign Clients dans chaque service
2. Implémenter les appels inter-services
3. Tester avec Postman/Insomnia

### Phase 3: Communication asynchrone
1. Configurer RabbitMQ
2. Implémenter publishers/listeners
3. Tester avec messages

### Phase 4: Frontend integration
1. Connecter frontend aux endpoints de l'API Gateway
2. Tester les flux complets

---

## 📊 Fichiers clés à vérifier:

```
apiGateway/
├── application.yml                  → Routes + Configuration Eureka
└── pom.xml                          → Dépendances

Config pour chaque service:
├── src/main/resources/application.properties
├── Client/
│   ├── MedecinClient.java          → Feign client structure
│   └── PatientClient.java          → Feign client structure
└── pom.xml                         → Spring Cloud dependencies
```

---

## 🔗 Exemple de flux d'intégration:

```
Frontend (React)
    ↓
    API Gateway (8083)
    ├→ /api/medecins/** → ms-medecins (8081)
    ├→ /api/patients/** → ms-patient (8081)
    ├→ /api/urgences/** → Urgence (8089)
    │   ├ MedecinClient → ms-medecins
    │   ├ PatientClient → ms-patient
    │   └ RabbitMQ → broadcast urgence events
    └→ /api/appointments/** → appointment-service

Services découverts via Eureka (8761)
```

---

## ⚙️ Configuration à vérifier maintenant:

1. Ports des services manquants
2. Configuration du gateway.routes()
3. Présence de Feign et RabbitMQ dans pom.xml de chaque service
4. Configuration des eureka.client.service-url

---

## 📌 Prochaines actions:

- [ ] Explorer chaque service pour vérifier ports
- [ ] Vérifier application.yml/properties du gateway
- [ ] Vérifier dépendances Spring Cloud dans pom.xml
- [ ] Tester Eureka server startup
- [ ] Tester routes du gateway
- [ ] Implémenter Feign clients manquants
- [ ] Configurer RabbitMQ pour tous les services
