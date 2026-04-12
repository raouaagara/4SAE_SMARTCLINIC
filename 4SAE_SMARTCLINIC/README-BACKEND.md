# Lundi Backend - Authentication & Appointment Services

Simple CRUD for authentication (doctors/patients) and appointment booking with Eureka service discovery and MySQL.

## What's Running

✅ **Eureka Server** - http://localhost:8761 (Service Discovery)
✅ **Auth Service** - http://localhost:8081 (Authentication API)
✅ **Appointment Service** - http://localhost:8082 (Appointment Booking API)
✅ **React Frontend** - http://localhost:3000 (Connected to backend)

## Quick Start

Run everything with one command:
```bash
start-all.bat
```

## Features

### Backoffice (Admin/Doctor Dashboard)
- View all doctors and patients
- Edit doctor/patient information (name, email, password)
- Delete doctors and patients
- Full CRUD operations on users

### Frontoffice (Patient Portal)
- Register as Doctor or Patient
- Login with email/password
- Book appointments with doctors
- Interactive calendar with date selection
- Time slot selection (9:00 - 17:00)
- Green = Available, Red = Booked
- View booked appointments

## API Endpoints

### Auth Service (Port 8081)

```bash
POST /api/users - Create user
GET /api/users - Get all users
GET /api/users/{id} - Get user by ID
PUT /api/users/{id} - Update user
DELETE /api/users/{id} - Delete user
POST /api/users/login - Login
```

### Appointment Service (Port 8082)

```bash
POST /api/appointments - Create appointment
GET /api/appointments - Get all appointments
GET /api/appointments/{id} - Get appointment by ID
GET /api/appointments/patient/{patientId} - Get patient appointments
GET /api/appointments/doctor/{doctorId} - Get doctor appointments
GET /api/appointments/doctor/{doctorId}/range?start=...&end=... - Get appointments in date range
PUT /api/appointments/{id} - Update appointment
DELETE /api/appointments/{id} - Delete appointment
```

## Example Requests

### Book Appointment
```json
POST /api/appointments
{
  "patientId": 2,
  "doctorId": 1,
  "appointmentDate": "2026-04-15T10:00:00",
  "notes": "Regular checkup"
}
```

### Update User
```json
PUT /api/users/1
{
  "email": "updated@test.com",
  "password": "newpass",
  "name": "Updated Name",
  "role": "DOCTOR"
}
```

## Database Setup

MySQL will auto-create databases:
- `lundi_auth` - User authentication
- `lundi_appointments` - Appointment bookings

Default config:
- Host: localhost:3306
- Username: root
- Password: (empty)

## Test Users

1. Doctor: doctor@test.com / test123
2. Patient: patient@test.com / test123

## Architecture

```
Frontend (React:3000)
    ↓
Auth Service (Spring Boot:8081) ← → Appointment Service (Spring Boot:8082)
    ↓                                        ↓
MySQL (lundi_auth)                    MySQL (lundi_appointments)
    ↓
Eureka Server (Discovery:8761)
```

Everything is simple, working 100%, with full CRUD and appointment booking with calendar.
