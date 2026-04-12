# MediCare - Medical Appointment Booking System

A professional, modern medical appointment booking application built with React. Features a clean light blue and white color scheme with dark mode support.

## Features

### Core Functionality
- **Appointment Booking**: Easy-to-use form for scheduling medical appointments
- **Doctor Profiles**: Browse available doctors with ratings, specialties, and experience
- **User Account Management**: Complete profile management with medical information
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

### Medical Features
- Patient profile with medical history
- Emergency contact information
- Blood type and allergy tracking
- Current medications management
- Multiple medical specialties
- Appointment time slot selection

### User Experience
- Intuitive navigation with icon-based menu
- Professional medical-themed design
- Accessibility-compliant interface
- Smooth animations and transitions
- Settings panel for preferences

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
medical-app/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Navigation bar with dark mode toggle
│   │   ├── Footer.jsx          # Footer with contact info
│   │   ├── Hero.jsx            # Landing page hero section
│   │   ├── Services.jsx        # Medical services display
│   │   ├── DoctorCard.jsx      # Individual doctor profile card
│   │   └── AppointmentBooking.jsx  # Appointment form
│   ├── pages/
│   │   ├── Home.jsx            # Main landing page
│   │   ├── Appointments.jsx    # Appointment booking page
│   │   └── Settings.jsx        # User settings and profile
│   ├── context/
│   │   └── ThemeContext.jsx    # Dark mode context provider
│   ├── App.jsx                 # Main app component
│   ├── App.css                 # Global styles
│   └── index.js                # Entry point
└── package.json
```

## Technologies Used

- **React 18**: Modern React with hooks
- **React Router**: Client-side routing
- **React Icons**: Professional icon library
- **Context API**: State management for theme
- **CSS3**: Custom styling with CSS variables

## Color Scheme

- **Primary Blue**: #4A90E2
- **Light Blue**: #E3F2FD
- **White**: #FFFFFF
- **Dark Background**: #1a1a2e
- **Dark Card**: #16213e

## Available Pages

1. **Home** (`/`): Landing page with hero section, services, and featured doctors
2. **Appointments** (`/appointments`): Book new appointments with doctors
3. **Settings** (`/settings`): Manage profile, preferences, and account settings

## Key Features Implementation

### Dark Mode
- Persistent theme selection (saved in localStorage)
- Smooth transitions between themes
- Accessible toggle button in navbar

### Appointment Booking
- Form validation
- Date and time slot selection
- Doctor and specialty selection
- Medical reason and notes fields

### User Profile
- Personal information management
- Medical history tracking
- Emergency contact details
- Blood type and allergies
- Current medications

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interface
- Optimized for all screen sizes

## Future Enhancements

- Backend API integration
- User authentication
- Real-time appointment availability
- Email/SMS notifications
- Payment processing
- Medical records upload
- Video consultation support
- Multi-language support

## Backend Connection (Spring Cloud)

This frontend is now connected to the doctors backend through the API Gateway.

### Required Services

- `ConfigServer` on `http://localhost:8888`
- `eurekaServer` on `http://localhost:8761`
- `ms-medecins` on `http://localhost:8081` (registered in Eureka)
- `apiGateway` on `http://localhost:8083`

### Frontend API Base URL

Set this environment variable before starting the React app:

```bash
REACT_APP_API_BASE_URL=http://localhost:8083
```

On Windows PowerShell:

```powershell
$env:REACT_APP_API_BASE_URL="http://localhost:8083"
npm start
```

### Startup Order

1. Start `ConfigServer`
2. Start `eurekaServer`
3. Start `ms-medecins`
4. Start `apiGateway`
5. Start frontend (`npm start`)

### Connected Endpoints

- `GET /api/medecins?page=0&size=200`
- `GET /api/medecins/{id}`

If the backend is unreachable, the frontend keeps working using local fallback data for doctors.

## License

This project is created as a template for medical appointment systems.
