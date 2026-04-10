# 🏥 Healthcare Front-Office — Guide de démarrage

## Architecture complète

```
┌─────────────────────────────────────────────────────────┐
│                    NAVIGATEUR                           │
│              http://localhost:3000                      │
└─────────────────────┬───────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│              REACT FRONT-OFFICE                         │
│  Login → Keycloak OAuth2 (PKCE)                         │
│  Rôle admin   → /admin/dashboard + /patients + /doctors │
│  Rôle doctor  → /doctor/dashboard + /patients           │
│  Rôle patient → /patient/dashboard                      │
└──────────────────────┬──────────────────────────────────┘
                       │ Bearer JWT Token
                       ▼
┌─────────────────────────────────────────────────────────┐
│           API GATEWAY   :8080                           │
│  Valide JWT via Keycloak (:8180)                        │
│  Route /api/patients/** → patient-service               │
│  Route /api/doctors/**  → doctor-service                │
└──────────┬──────────────────────────┬───────────────────┘
           │ Feign (sync)             │ Feign (sync)
           ▼                          ▼
┌──────────────────┐      ┌──────────────────────────────┐
│  PATIENT SERVICE │      │       DOCTOR SERVICE          │
│  :8081           │      │       :8082                   │
│  mysql-patient   │      │  mysql-doctor                 │
│  Publisher ──────┼─────►│  Listener (RabbitMQ)          │
└──────────────────┘      └──────────────────────────────┘
         │                          │
         └──────────┬───────────────┘
                    ▼
         ┌─────────────────┐   ┌─────────────┐
         │   RABBITMQ      │   │  KEYCLOAK   │
         │   :5672 / 15672 │   │  :8180      │
         └─────────────────┘   └─────────────┘
```

---

## 🚀 Démarrage rapide

### Option A — Tout avec Docker Compose

```bash
# Depuis le dossier racine (là où est docker-compose.yml)
docker-compose up -d

# Vérifier que tout tourne
docker-compose ps
```

**Puis accéder à :**
| Service | URL |
|---------|-----|
| Frontend React | http://localhost:3000 |
| Keycloak Admin | http://localhost:8180/admin (admin/admin) |
| RabbitMQ UI | http://localhost:15672 (guest/guest) |
| Eureka Dashboard | http://localhost:8761 |
| API Gateway | http://localhost:8080 |

---

### Option B — Développement local (sans Docker)

#### 1. Lancer Keycloak
```bash
# Télécharger Keycloak 23 si pas installé
# https://www.keycloak.org/downloads

# Lancer en mode dev avec import du realm
bin/kc.sh start-dev --import-realm
# Copier keycloak/realm-export.json dans data/import/
```

#### 2. Lancer RabbitMQ
```bash
docker run -d --name rabbitmq \
  -p 5672:5672 -p 15672:15672 \
  rabbitmq:3.12-management
```

#### 3. Lancer tes services Spring Boot
```bash
# Dans chaque dossier (config-server en premier)
mvn spring-boot:run

# Ordre : config-server → discovery-server → patient-service → doctor-service → api-gateway
```

#### 4. Lancer le frontend
```bash
cd healthcare-frontend
npm install
npm start
# → http://localhost:3000
```

---

## 🔑 Comptes de test (créés automatiquement)

| Utilisateur | Mot de passe | Rôle | Dashboard |
|-------------|--------------|------|-----------|
| admin | admin123 | admin | Statistiques globales, CRUD complet |
| dr.martin | doctor123 | doctor | Ses patients, son profil médecin |
| dr.dupont | doctor123 | doctor | Ses patients, son profil médecin |
| patient.ben | patient123 | patient | Son dossier + médecin assigné |
| patient.sara | patient123 | patient | Son dossier + médecin assigné |

---

## ⚙️ Configuration Keycloak (si realm non importé)

Si le realm ne s'importe pas automatiquement :

1. Aller sur http://localhost:8180/admin
2. Créer un realm : `healthcare`
3. Créer un client :
   - Client ID : `healthcare-frontend`
   - Client type : **Public**
   - Valid redirect URIs : `http://localhost:3000/*`
   - Web origins : `http://localhost:3000`
   - Activer **Standard flow** + **PKCE S256**
4. Créer les rôles realm : `admin`, `doctor`, `patient`
5. Créer les utilisateurs et assigner les rôles

---

## 🔄 Flux RabbitMQ

Quand tu crées un patient avec un médecin assigné :

```
POST /api/patients
  → PatientService.createPatient()
  → PatientEventProducer.publishPatientCreated()
  → Queue: patient.events
  → PatientEventListener (DoctorService)
  → DoctorService.incrementPatientCount()
```

Tu peux voir les messages en temps réel sur **http://localhost:15672** → Queues → `patient.events`

---

## 🐞 Problèmes fréquents

**"CORS error" sur le frontend**
→ Vérifie que `http://localhost:3000` est dans les Web Origins du client Keycloak

**"401 Unauthorized" sur les API**
→ Vérifie que le token est bien envoyé : ouvre DevTools → Network → regarde le header `Authorization`

**"Patient non trouvé" sur le dashboard patient**
→ Le dashboard cherche le patient par email. Crée d'abord le patient dans le système avec le même email que l'utilisateur Keycloak.

**RabbitMQ ne reçoit pas les messages**
→ Vérifie que `patient-service` et `doctor-service` sont connectés au même RabbitMQ (même host/port)
→ Ouvre http://localhost:15672 → Queues pour voir si `patient.events` existe

---

## 📁 Structure du projet

```
healthcare-microservices/
├── docker-compose.yml          ← Lance tout le stack
├── keycloak/
│   └── realm-export.json       ← Realm importé automatiquement
├── api-gateway/
├── config-server/
├── doctor-service/
├── patient-service/
└── healthcare-frontend/        ← Front React
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── App.js              ← Routing par rôle
        ├── keycloak.js         ← Config Keycloak
        ├── styles.css          ← Design complet
        ├── context/
        │   └── AuthContext.js  ← Rôles + user info
        ├── services/
        │   └── api.js          ← Axios + JWT auto
        ├── components/
        │   └── Layout.js       ← Sidebar par rôle
        └── pages/
            ├── LoginPage.js
            ├── AdminDashboard.js
            ├── DoctorDashboard.js
            ├── PatientDashboard.js
            ├── PatientsPage.js
            └── DoctorsPage.js
```
