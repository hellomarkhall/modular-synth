// src/components/NotificationContext.jsx

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

/**
 * A React Context for a global, application-wide notification system.
 * This context manages the state of notifications (message, type, visibility)
 * and provides a hook for any component to trigger a new notification.
 */
const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState({
    message: '',
    type: 'success', // 'success', 'error', 'info'
    isVisible: false,
  });

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type, isVisible: true });
    // Automatically hide the notification after 3 seconds
    setTimeout(() => {
      setNotification(prev => ({ ...prev, isVisible: false }));
    }, 3000);
  }, []);

  const value = useMemo(() => ({ notification, showNotification }), [notification, showNotification]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

