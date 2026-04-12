import React, { createContext, useContext, useState } from 'react';

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children, showToast }) => {
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Critical emergency reported in ER Room 1', date: new Date().toISOString(), read: false },
    { id: 2, message: 'Ambulance AMB-12 returned to base', date: new Date(Date.now() - 3600000).toISOString(), read: false }
  ]);

  const addNotification = (message, type = 'info') => {
    const newNotif = {
      id: Date.now(),
      message,
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    
    if (showToast) {
      showToast(message, type);
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getUnreadCount = () => {
    return notifications.filter(n => !n.read).length;
  };

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, markAllAsRead, getUnreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
};
