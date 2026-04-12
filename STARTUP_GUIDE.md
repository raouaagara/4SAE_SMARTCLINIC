# 🚀 STARTUP GUIDE - 4SAE SMARTCLINIC

Guide complet pour démarrer tous les microservices localement.

---

## 📋 Prérequis

- Java 11+ ✅
- Maven ✅
- MySQL Server ✅
- Node.js + npm ✅
- Git ✅

DB Tools (optionnel mais recommandé):
- MySQL Workbench OU
- PhpMyAdmin OU
- DBeaver

---

## 🗄️ ÉTAPE 1: Préparer les Bases de Données

### Option A: MySQL CLI
```bash
# Accéder à MySQL
mysql -u root -p

# Créer les bases de données
CREATE DATABASE eureka_db;
CREATE DATABASE auth_db;
CREATE DATABASE appointment_db;
CREATE DATABASE ms_medecins;
CREATE DATABASE ms_emergency;
CREATE DATABASE patient_db;
CREATE DATABASE dossier_medical_db;

# Vérifier
SHOW DATABASES;
```

### Option B: Laisser Hibernate créer les tables
Les services vont créer les tables automatiquement via `spring.jpa.hibernate.ddl-auto=update`

---

## 🏃 ÉTAPE 2: Démarrer les Services (dans cet ordre)

### 1️⃣ **Eureka Server** (Service Discovery)
```bash
cd eurekaServer
mvn clean spring-boot:run
# Ou: .\mvnw spring-boot:run

# Vérifier: http://localhost:8761
# Vous verrez "Eureka Dashboard" - pas encore de services inscrit
```

### 2️⃣ **Config Server** (Configuration Centralisée)
```bash
cd ../ConfigServer
mvn clean spring-boot:run

# Vérifier: http://localhost:8888/health
```

### 3️⃣ **API Gateway** (Routeur Central)
```bash
cd ../apiGateway
mvn clean spring-boot:run

# Vérifier: http://localhost:8083/health
```

### 4️⃣ **ms-medecins** (Service Médecins)
```bash
cd ../ms-medecins
mvn clean spring-boot:run

# Vérifier: http://localhost:8081/api/medecins
# Devrait voir: {"content": [], ...}
# Et dans Eureka: http://localhost:8761 → ms-medecins enregistré
```

### 5️⃣ **ms-patient** (Service Patient)
```bash
cd ../ms-patient
mvn clean spring-boot:run

# Vérifier: http://localhost:8081 (même port sur docker)
# Dans Eureka: patient-service enregistré
```

### 6️⃣ **Urgence** (Service d'Urgence)
```bash
cd ../Urgence
mvn clean spring-boot:run

# Vérifier: http://localhost:8089/api/urgences
# Dans Eureka: emergency enregistré
```

### 7️⃣ **auth-service** (Service d'Authentification)
```bash
cd ../auth-service
mvn clean spring-boot:run

# Vérifier: http://localhost:8082/health
# Dans Eureka: auth-service enregistré
```

### 8️⃣ **appointment-service** (Service Rendez-vous)
```bash
cd ../appointment-service
mvn clean spring-boot:run

# Vérifier: http://localhost:8084/health
# Dans Eureka: appointment-service enregistré
```

### 9️⃣ **Frontend** (React App)
```bash
cd frontend
npm install
npm start

# Vérifier: http://localhost:3000
# Utilisez auth frontend pour accéder aux services
```

---

## ✅ VÉRIFICATION COMPLÈTE

### Eureka Dashboard
```
http://localhost:8761
Vous devriez voir tous les services enregistrés:
- ms-medecins
- patient-service
- emergency
- auth-service
- appointment-service
- api-gateway (optionnel, parfois caché)
```

### API Gateway Routes
```bash
# Test 1: Accéder à ms-medecins via Gateway
curl http://localhost:8083/api/medecins

# Test 2: Accéder à urgence via Gateway
curl http://localhost:8083/api/urgences

# Test 3: Accéder à auth via Gateway
curl http://localhost:8083/api/auth/health

# Test 4: Frontend peut appeler le Gateway
# (fronend utilise automatiquement http://localhost:8083)
```

---

## 🧪 TEST QUICK - Communication Inter-Services

### Test 1: Vérifier que tout est enregistré
```bash
curl http://localhost:8761/eureka/apps -H "Accept: application/json" | jq '.applications.application[] | .name'
```

### Test 2: Créer un médecin
```bash
curl -X POST http://localhost:8083/api/medecins \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test",
    "prenom": "Dr",
    "email": "test@test.com",
    "telephone": "123456",
    "specialite": "Cardiologie"
  }'
```

### Test 3: Récupérer la charge d'un médecin
```bash
curl http://localhost:8083/api/medecins/1/charge
```

### Test 4: GET tous les médecins
```bash
curl http://localhost:8083/api/medecins
```

---

## ⚠️ TROUBLESHOOTING

### Problem: "Service not available" via Gateway
**Solution:**
1. Vérifier Eureka: `http://localhost:8761`
2. Vérifier que le service s'y affiche
3. Attendre 30-60 secondes (temps de sync)
4. Vérifier les logs du service pour erreurs

### Problem: "java.net.ConnectException: Connection refused"
**Solution:**
1. Vérifier que le service est démarré
2. Vérifier le port: `netstat -an | grep LISTENING` (Windows)
3. Vérifier que MySQL est en marche
4. Vérifier la base de données existe

### Problem: "No database selected"
**Solution:**
1. Créer la base de données spécifique:
   ```sql
   CREATE DATABASE [service_name]_db;
   ```
2. Ou laisser Hibernate la créer (défaut)

### Problem: "Eureka Client not registered"
**Solution:**
1. Attendre 1-2 minutes (temps de découverte)
2. Vérifier les logs du service pour "Registering..."
3. Vérifier Eureka URL dans application.properties

---

## 📊 ÉTAT ATTENDU APRÈS DÉMARRAGE

```
✅ Eureka Dashboard:
   - 8 services enregistrés
   - Status: UP

✅ API Gateway:
   - 6 routes actives
   - CORS enabled

✅ Chaque service:
   - Port unique
   - Database créée
   - Enregistré à Eureka

✅ Frontend:
   - Runs on :3000
   - Peut appeler API Gateway
   - Peut créer/modifier médecins + voir charge
```

---

## 🐳 ALTERNATIVE: Docker Compose (Futur)

```bash
# À implémenter:
docker-compose up -d

# Cela démarre:
# - MySQL
# - RabbitMQ
# - Tous les microservices
# - Frontend
```

---

## 📝 NOTES IMPORTANTES

1. **Ports réservés:**
   - 3000: Frontend
   - 8083: API Gateway
   - 8761: Eureka
   - 8888: Config Server
   - 8081-8085: Microservices
   - 3306: MySQL

2. **Premiere fois?**
   - Laisser Hibernate créer les tables (slow première fois)
   - Attendre ~5-10 minutes pour que tout démarre

3. **Problèmes de ports?**
   - Changer le port dans application.properties du service
   - Mettre à jour API Gateway routes
   - Redémarrer tous les services

4. **Terminer les services:**
   - Ctrl+C dans chaque terminal
   - Ou: `pkill -f spring-boot` (Unix)
   - Ou: `taskkill /IM java.exe /F` (Windows)

---

## 🎯 PROCHAINE ÉTAPE APRÈS DÉMARRAGE

Une fois tous les services en marche:

1. ✅ Tester Login: http://localhost:3000
2. ✅ Créer un médecin: Admin panel
3. ✅ Vérifier charge: Doctor profil page
4. ✅ Tester urgence: Créatest une urgence
5. ✅ Vérifier communication: Voir si la charge se met à jour

---

## 💻 COMMANDES ÚTILES

```bash
# Voir tous les services Java en marche
jps -l

# Tuer un service par port
# Linux: lsof -ti:8081 | xargs kill -9
# Windows: netstat -ano | findstr :8081

# Vérifier port disponible
# Linux: lsof -i :8081
# Windows: netstat -ano | findstr :8081

# Rebuild tout
mvn clean install

# Rebuild sans tests (faster)
mvn clean install -DskipTests
```

---

## 📞 SUPPORT

Si un service ne démarre pas:
1. Lire les logs complètement
2. Vérifier la base de données
3. Vérifier que Eureka est accessible
4. Vérifier les dépendances Maven
5. Vérifier le port n'est pas utilisé
