import api from './api';

export const leadsApi = {
    getLeads: async () => {
        // Uses the base URL and interceptors from api.js
        // Endpoint: http://localhost:3056/api/leads
        return api.get('/leads');
    }
};
