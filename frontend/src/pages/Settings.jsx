import React, { useState } from 'react';
import { FaUser, FaBell, FaLock, FaMoon } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

const Settings = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);
  
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    emergencyContact: '',
    bloodType: '',
    allergies: '',
    medications: ''
  });

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    console.log('Profile updated:', profileData);
    alert('Profile information saved successfully!');
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        <h1 className="section-title">Account Settings</h1>

        {/* Profile Information */}
        <div className="settings-section fade-in">
          <h2>
            <FaUser style={{ marginRight: '0.5rem' }} />
            Profile Information
          </h2>
          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                className="form-control"
                value={profileData.fullName}
                onChange={handleProfileChange}
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                value={profileData.email}
                onChange={handleProfileChange}
                placeholder="your.email@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                className="form-control"
                value={profileData.phone}
                onChange={handleProfileChange}
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth</label>
              <input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                className="form-control"
                value={profileData.dateOfBirth}
                onChange={handleProfileChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                className="form-control"
                value={profileData.address}
                onChange={handleProfileChange}
                rows="3"
                placeholder="Your address"
              />
            </div>

            <div className="form-group">
              <label htmlFor="emergencyContact">Emergency Contact</label>
              <input
                type="text"
                id="emergencyContact"
                name="emergencyContact"
                className="form-control"
                value={profileData.emergencyContact}
                onChange={handleProfileChange}
                placeholder="Name and phone number"
              />
            </div>

            <div className="form-group">
              <label htmlFor="bloodType">Blood Type</label>
              <select
                id="bloodType"
                name="bloodType"
                className="form-control"
                value={profileData.bloodType}
                onChange={handleProfileChange}
              >
                <option value="">Select blood type</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="allergies">Known Allergies</label>
              <textarea
                id="allergies"
                name="allergies"
                className="form-control"
                value={profileData.allergies}
                onChange={handleProfileChange}
                rows="3"
                placeholder="List any known allergies"
              />
            </div>

            <div className="form-group">
              <label htmlFor="medications">Current Medications</label>
              <textarea
                id="medications"
                name="medications"
                className="form-control"
                value={profileData.medications}
                onChange={handleProfileChange}
                rows="3"
                placeholder="List current medications"
              />
            </div>

            <button type="submit" className="btn-primary">
              Save Profile Information
            </button>
          </form>
        </div>

        {/* Preferences */}
        <div className="settings-section fade-in">
          <h2>
            <FaBell style={{ marginRight: '0.5rem' }} />
            Preferences
          </h2>
          
          <div className="setting-item">
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>
                <FaMoon style={{ marginRight: '0.5rem' }} />
                Dark Mode
              </h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
                Toggle dark mode theme
              </p>
            </div>
            <div 
              className={`toggle-switch ${isDarkMode ? 'active' : ''}`}
              onClick={toggleTheme}
              role="switch"
              aria-checked={isDarkMode}
              tabIndex={0}
            >
              <div className="toggle-slider"></div>
            </div>
          </div>

          <div className="setting-item">
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Notifications</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
                Receive appointment reminders
              </p>
            </div>
            <div 
              className={`toggle-switch ${notifications ? 'active' : ''}`}
              onClick={() => setNotifications(!notifications)}
              role="switch"
              aria-checked={notifications}
              tabIndex={0}
            >
              <div className="toggle-slider"></div>
            </div>
          </div>

          <div className="setting-item">
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Email Updates</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
                Receive health tips and updates
              </p>
            </div>
            <div 
              className={`toggle-switch ${emailUpdates ? 'active' : ''}`}
              onClick={() => setEmailUpdates(!emailUpdates)}
              role="switch"
              aria-checked={emailUpdates}
              tabIndex={0}
            >
              <div className="toggle-slider"></div>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="settings-section fade-in">
          <h2>
            <FaLock style={{ marginRight: '0.5rem' }} />
            Security
          </h2>
          <button className="btn-secondary" style={{ marginBottom: '1rem' }}>
            Change Password
          </button>
          <button className="btn-secondary">
            Enable Two-Factor Authentication
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
