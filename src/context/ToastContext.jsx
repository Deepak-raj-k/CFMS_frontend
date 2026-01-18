
import React, { createContext, useContext, useState, useCallback } from 'react';
import Toast from '../components/common/Toast';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({ 
    isVisible: false, 
    type: 'info', 
    message: '' 
  });

  const showToast = useCallback((type, message) => {
    setToast({ isVisible: true, type, message });
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        hideToast();
    }, 3000);
  }, []);

  const hideToast = useCallback(() => {
    setToast(prev => ({ ...prev, isVisible: false }));
  }, []);

  const success = (message) => showToast('success', message);
  const error = (message) => showToast('error', message);
  const info = (message) => showToast('info', message);
  const warning = (message) => showToast('warning', message);

  return (
    <ToastContext.Provider value={{ success, error, info, warning }}>
      {children}
      <Toast 
        type={toast.type} 
        message={toast.message} 
        isVisible={toast.isVisible} 
        onClose={hideToast}
      />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
