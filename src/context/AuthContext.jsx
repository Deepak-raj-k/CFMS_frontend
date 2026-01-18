
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/auth.api';
import { rbacApi } from '../services/rbac.api';
import { platformSettingsApi } from '../services/platformSettings.api';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

const DEFAULT_PLATFORM_SETTINGS = [
    { key: 'platform_name', value: 'VoiceOps Enterprise' },
    { key: 'support_email', value: 'support@voiceops.com' },
    { key: 'default_timezone', value: 'UTC' },
    { key: 'security_min_password_length', value: '8' },
    { key: 'security_require_special_chars', value: 'true' },
    { key: 'security_require_numbers', value: 'true' },
    { key: 'security_session_timeout', value: '60' },
    { key: 'security_max_login_attempts', value: '5' },
    { key: 'security_password_login_enabled', value: 'true' },
    { key: 'auth_email_enabled', value: 'true' },
    { key: 'auth_google_enabled', value: 'false' },
    { key: 'auth_google_client_id', value: '' },
    { key: 'auth_allowed_domains', value: '' },
    { key: 'email_from_address', value: 'noreply@voiceops.com' },
    { key: 'email_from_name', value: 'VoiceOps System' },
    { key: 'email_footer_text', value: '© 2024 VoiceOps Inc. All rights reserved.' },
    { key: 'notif_low_credit_threshold', value: '20' },
    { key: 'notif_system_enabled', value: 'true' },
    { key: 'notif_email_enabled', value: 'true' },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [roleId, setRoleId] = useState(null);
  const [sidebarMenus, setSidebarMenus] = useState([]);
  const [platformSettings, setPlatformSettings] = useState(null); // Store Key-Value object
  const [currentScreenActions, setCurrentScreenActions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper to parse settings array to object
  const parseSettings = (settingsArray) => {
      if (!Array.isArray(settingsArray)) return {};
      return settingsArray.reduce((acc, item) => {
          acc[item.key] = item.value;
          return acc;
      }, {});
  };

  const loadPlatformSettings = async () => {
      try {
          const response = await platformSettingsApi.getSettings();
          if (response.data && Array.isArray(response.data)) {
              setPlatformSettings(parseSettings(response.data));
          }
      } catch (err) {
          console.error("Failed to load platform settings:", err);
      }
  };

  // We might not have navigate here if AuthProvider is outside Router.
  // Ideally AuthProvider is inside Router.

  const login = async (email, password) => {
    console.log("login() called");
    try {
      const response = await authApi.login(email, password);
      // Response structure: { success, data: { accessToken, ... } }
      const token = response?.data?.accessToken; 
      const refreshToken = response?.data?.refreshToken;
      
      if (token) {
        localStorage.setItem('auth_token', token);
        if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
        
        // --- Platform Settings Check & Seeding ---
        try {
            const settingsRes = await platformSettingsApi.getSettings();
            // If no data or empty array, seed defaults
            if (!settingsRes.data || (Array.isArray(settingsRes.data) && settingsRes.data.length === 0)) {
                console.log("No platform settings found. Seeding defaults...");
                await platformSettingsApi.createSettings(DEFAULT_PLATFORM_SETTINGS);
                setPlatformSettings(parseSettings(DEFAULT_PLATFORM_SETTINGS));
            } else {
                console.log("Platform settings loaded successfully.");
                setPlatformSettings(parseSettings(settingsRes.data));
            }
        } catch (settingsErr) {
            console.error("Failed to check/seed platform settings during login:", settingsErr);
            // Non-blocking: Allow login to proceed even if settings fail check
        }
        // ------------------------------------------

        await loadUser();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setRoleId(null);
    setSidebarMenus([]);
    setPlatformSettings(null);
    setCurrentScreenActions([]);
    // window.location.href = '/signin'; // simple redirect
  };

  const loadUser = async () => {
    console.log("loadUser() called");
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Load settings in parallel or sequence
      loadPlatformSettings();

      // 1. Get Profile
      const response = await authApi.getProfile();
      // Handle potential wrapper: { success: true, data: { ...user } } or direct user object
      const profile = response.data || response;

      if (profile) {
        setUser(profile);
        // Assuming profile has roleId. Adjust property name if needed (e.g. role_id, role.id)
        // User said "Save userId and roleId"
        const rId = profile.roleId || profile.role?.id;
        console.log('Extracted Role ID:', rId);
        setRoleId(rId);

        if (rId) {
          // 2. Load RBAC Menu
          await loadMenu(rId);
        }
      }
    } catch (error) {
      console.error("Failed to load user", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const [allowedRoutes, setAllowedRoutes] = useState([]);

  // ...

  const loadMenu = async (rId) => {
    try {
      console.log('Loading menu for role:', rId);
      const response = await rbacApi.getMenuByRole(rId);
      console.log('Menu API Response:', response);
      
      // Handle potential response wrapper
      const menus = response.data || response;
      console.log('Menus to store:', menus);

      setSidebarMenus(menus);
      
      // Flatten routes for easier checking
      const routes = [];
      const extractRoutes = (items) => {
          if (!Array.isArray(items)) {
              console.warn('Expected array for menu items, got:', typeof items);
              return;
          }
          items.forEach(item => {
              if (item.route) routes.push(item); // It's a screen
              if (item.screens) extractRoutes(item.screens); // It's a module
          });
      };
      extractRoutes(menus);
      console.log('Extracted allowed routes:', routes);
      setAllowedRoutes(routes);
    } catch (error) {
      console.error("Failed to load menus", error);
    }
  };

  // Step 5: Screen Action Control
  const loadScreenActions = async (screenId) => {
    try {
      const actions = await rbacApi.getScreenActions(screenId);
      setCurrentScreenActions(actions);
      return actions;
    } catch (error) {
      console.error("Failed to load actions", error);
      return [];
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      roleId, 
      sidebarMenus,
      platformSettings, // Expose settings
      allowedRoutes, 
      currentScreenActions, 
      login, 
      logout,
      loading,
      loadScreenActions,
      loadPlatformSettings
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
