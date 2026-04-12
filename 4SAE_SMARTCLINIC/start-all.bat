@echo off
echo Starting Lundi Application...
echo.

echo [1/4] Starting Eureka Server (port 8761)...
start "Eureka Server" cmd /k "cd eureka-server && mvn spring-boot:run"
timeout /t 15 /nobreak

echo [2/4] Starting Auth Service (port 8081)...
start "Auth Service" cmd /k "cd auth-service && mvn spring-boot:run"
timeout /t 20 /nobreak

echo [3/4] Starting Appointment Service (port 8082)...
start "Appointment Service" cmd /k "cd appointment-service && mvn spring-boot:run"
timeout /t 20 /nobreak

echo [4/4] Starting React Frontend (port 3000)...
start "React Frontend" cmd /k "cd Lundi && npm start"

echo.
echo All services started!
echo - Eureka Dashboard: http://localhost:8761
echo - Auth API: http://localhost:8081/api/users
echo - Appointment API: http://localhost:8082/api/appointments
echo - Frontend: http://localhost:3000
echo.
pause
