
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import Toast from '../components/common/Toast';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({ 
    isVisible: false, 
    type: 'info', 
    message: '' 
  });

  const timerRef = React.useRef(null);

  const hideToast = useCallback(() => {
    setToast(prev => ({ ...prev, isVisible: false }));
    if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
    }
  }, []);

  const showToast = useCallback((type, message) => {
    if (timerRef.current) {
        clearTimeout(timerRef.current);
    }
    
    setToast({ isVisible: true, type, message });
    
    // Auto hide after 5 seconds
    timerRef.current = setTimeout(() => {
        hideToast();
    }, 5000);
  }, [hideToast]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
    };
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
