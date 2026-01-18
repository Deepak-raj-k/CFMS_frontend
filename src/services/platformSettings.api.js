
import api from './api';

export const platformSettingsApi = {
    // 1. GET PLATFORM SETTINGS
    getSettings: async () => {
        return api.get('/platform-settings');
    },

    // 2. BULK UPDATE PLATFORM SETTINGS
    updateSettings: async (settings) => {
        // Backend expects structured payload: { settings: [{key, value}, ...] }
        const payload = {
            settings: Array.isArray(settings) ? settings : [settings]
        };
        return api.put('/platform-settings', payload);
    },

    // 4. CREATE PLATFORM SETTINGS (SEEDING)
    createSettings: async (settings) => {
        // Backend expects structured payload: { settings: [{key, value}, ...] }
        const payload = {
            settings: Array.isArray(settings) ? settings : [settings]
        };
        return api.post('/platform-settings', payload);
    },

    // 3. LOGO UPLOAD
    uploadLogo: async (file) => {
        // FormData for multipart/form-data
        const formData = new FormData();
        formData.append('file', file);

        // Let axios set the content-type to multipart/form-data automatically
        return api.post('/platform-settings/logo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
};
