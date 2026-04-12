# Documentation API MS-Medecins

## Base URL

http://localhost:8081/api/medecins

## CRUD Endpoints

### Create Medecin

POST /api/medecins
Body: MedecinDTO

### Get Medecin by ID

GET /api/medecins/{id}

### Get All Medecins (Paginated)

GET /api/medecins?page=0&size=10

### Update Medecin

PUT /api/medecins/{id}
Body: MedecinDTO

### Delete Medecin

DELETE /api/medecins/{id}

## Search & Filter Endpoints

### Search Medecins

GET /api/medecins/search?search=nom&page=0&size=10

### Get Medecins by Specialite

GET /api/medecins/specialite/{specialite}?page=0&size=10

### Get Medecin by Email

GET /api/medecins/email/{email}

### Get Medecin by Matricule

GET /api/medecins/matricule/{matricule}

## Business Logic Endpoints

### Get All Active Medecins

GET /api/medecins/actifs/tous

### Get Active Medecins by Specialite

GET /api/medecins/actifs/specialite/{specialite}

### Get Medecins Ordered by Charge

GET /api/medecins/charge/ordre

### Count Active Medecins

GET /api/medecins/stats/actifs

### Count Total Medecins

GET /api/medecins/stats/total

### Get Dashboard Stats

GET /api/medecins/stats/dashboard

## Export Endpoints

### Export Medecins to Excel

GET /api/medecins/export/excel

### Export Medecins to CSV

GET /api/medecins/export/csv

## Notification Endpoints

### Send Appointment Confirmation

POST /api/medecins/{medecinId}/notifications/rendez-vous?patientId={patientId}&dateRendezvous={dateRendezvous}

### Send Reminder Notification

POST /api/medecins/{medecinId}/notifications/rappel

## MedecinDTO Structure

{
"id": 1,
"nom": "Ahmed",
"prenom": "Dr",
"matricule": "MED001",
"specialite": "Cardiologie",
"email": "dr.ahmed@hospital.com",
"telephone": "+216 98 123 456",
"licence": "LIC001",
"bio": "Spécialiste en cardiologie",
"adresse": "123 Rue de la Santé",
"codePostal": "1000",
"ville": "Tunis",
"pays": "Tunisie",
"tauxHoraire": 100.0,
"statut": "ACTIF",
"accepteNotifications": true,
"accepteSMS": true,
"patientAssignes": 45,
"tauxConsultationActuelle": 0.8,
"dateCreation": "2026-03-30T10:00:00",
"dateModification": "2026-03-30T10:00:00",
"actif": true
}
