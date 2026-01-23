
import api from './api';

export const agentApi = {
    // Agents
    getAgents: async () => {
        try {
            return await api.get('/agents');
        } catch (error) {
            console.warn("API /agents not implemented or failed. returning empty.", error);
            return [];
        }
    },
    getVoiceAgents: async (userId) => {
        try {
            return await api.get(`/voice-agents/user/${userId}`);
        } catch (error) {
            console.error("Failed to fetch voice agents", error);
            throw error;
        }
    },
    getAdminVoiceAgents: async () => {
        try {
            return await api.get('/voice-agents/admin');
        } catch (error) {
            console.error("Failed to fetch admin voice agents", error);
            throw error;
        }
    },
    syncVoiceAgents: async () => {
        try {
            return await api.get('/voice-agents/sync');
        } catch (error) {
            console.error("Failed to sync voice agents", error);
            throw error;
        }
    },
    getUserAgents: async (userId) => {
        try {
            return await api.get(`/voice-agents/useragents/${userId}`);
        } catch (error) {
            console.error("Failed to fetch user agent IDs", error);
            throw error;
        }
    },
    getAgentCount: async (userId) => {
        try {
            return await api.get(`/voice-agents/count/${userId}`);
        } catch (error) {
            console.error("Failed to fetch agent count", error);
            throw error;
        }
    },
    getVoiceAgent: async (agentId) => {
        try {
            return await api.get(`/voice-agents/${agentId}`);
        } catch (error) {
            console.error("Failed to fetch single voice agent", error);
            throw error;
        }
    },
    getAgent: async (id) => {
        return api.get(`/agents/${id}`);
    },
    createAgent: async (data) => {
        return api.post('/agents', data);
    },
    updateAgent: async (id, data) => {
        return api.put(`/agents/${id}`, data);
    },

    // Calls
    getCalls: async () => {
        try {
            return await api.get('/calls');
        } catch (error) {
            console.warn("API /calls not implemented or failed.", error);
            return [];
        }
    },

    // Conversations
    getConversations: async () => {
        try {
            return await api.get('/conversations');
        } catch (error) {
            console.warn("API /conversations not implemented or failed.", error);
            return [];
        }
    },

    // Stats
    getStats: async () => {
        try {
            return await api.get('/stats'); // or /dashboard/stats
        } catch (error) {
            console.warn("API /stats not implemented or failed. returning zeros.", error);
            return {
                totalAgents: 0,
                activeCalls: 0,
                totalCalls: 0,
                errors: 0
            };
        }
    }
};
