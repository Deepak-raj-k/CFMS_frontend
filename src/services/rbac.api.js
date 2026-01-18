
import api from './api';

export const rbacApi = {
    // Menu for Sidebar
    getMenuByRole: async (roleId) => {
        console.log("Calling menu API for roleId:", roleId);
        return api.get(`/menu-creator/${roleId}`);
    },

    // Actions for current screen
    getScreenActions: async (screenId) => {
        return api.get(`/menu-creator/screen/${screenId}/actions`);
    },

    // Admin: Roles
    getRoles: async () => {
        return api.get('/roles');
    },
    createRole: async (roleData) => {
        return api.post('/roles', roleData);
    },

    // Admin: Modules
    getModules: async () => {
        return api.get('/menu-modules');
    },
    createModule: async (moduleData) => {
        return api.post('/menu-modules', moduleData);
    },

    // Admin: Screens
    getScreens: async () => {
        return api.get('/menu-screens');
    },
    createScreen: async (screenData) => {
        return api.post('/menu-screens', screenData);
    },

    // Admin: Actions
    getActions: async () => {
        return api.get('/actions');
    },

    // Admin: Save Permissions
    savePermissions: async (roleId, permissionData) => {
        return api.post(`/roles/${roleId}`, permissionData);
    },

    // Admin: Users
    getUsers: async () => {
        return api.get('/users');
    }
};
