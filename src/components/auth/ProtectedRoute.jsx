
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading, allowedRoutes, loadScreenActions } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loading && allowedRoutes.length > 0) {
      const currentMenu = allowedRoutes.find(menu => {
          const menuPath = menu.route || menu.path;
          return location.pathname === menuPath; 
      });

      if (currentMenu && currentMenu.id) {
        loadScreenActions(currentMenu.id);
      }
    }
  }, [location.pathname, allowedRoutes, loading]);

  if (loading) {
    // Return a spinner or loader
    return <div className="p-4 flex justify-center items-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  const isAllowed = allowedRoutes.some(menu => {
      const menuPath = menu.route || menu.path;
      // Allow root or sub-routes
      return location.pathname === menuPath || location.pathname.startsWith(menuPath + '/');
  });

  if (allowedRoutes.length > 0 && !isAllowed && location.pathname !== '/') {
       return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
