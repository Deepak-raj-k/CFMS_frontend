
import api from './api';

export const retellApi = {
    generateAgent: async (payload) => {
        // Expected payload: { eventTitle, agentName, orgName, maxCallDuration, whoStarts, voice, voiceMailMessage, callerData, completeMessage }
        return api.post('/voice-ops/generate', payload);
    },
    getLlm: async (llmId) => {
        const response = await fetch(`https://api.retellai.com/get-retell-llm/${llmId}`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer key_f549c5287bc89f11a6c792acc2f6',
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch LLM details');
        }
        return response.json();
    },
    createAgent: async (payload) => {
        return api.post('/voice-ops/create-agent', payload);
    },
    startBatchCall: async (payload) => {
        return api.post('/voice-ops/start-batch-call', payload);
    },
    getVoices: async () => {
        const response = await fetch('https://api.retellai.com/list-voices', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer key_f549c5287bc89f11a6c792acc2f6',
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch voices');
        }
        return response.json();
    },
    getCallLogs: async (filter_criteria = null) => {
        const options = {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer key_f549c5287bc89f11a6c792acc2f6',
                'Content-Type': 'application/json'
            }
        };

        if (filter_criteria) {
            options.body = JSON.stringify({ filter_criteria });
        }

        const response = await fetch('https://api.retellai.com/v2/list-calls', options);
        if (!response.ok) {
            throw new Error('Failed to fetch call logs');
        }
        return response.json();
    },
    getPhoneNumbers: async () => {
        const response = await fetch('https://api.retellai.com/list-phone-numbers', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer key_f549c5287bc89f11a6c792acc2f6',
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch phone numbers');
        }
        return response.json();
    },
    getAgents: async () => {
        const response = await fetch('https://api.retellai.com/list-agents', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer key_f549c5287bc89f11a6c792acc2f6',
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch agents');
        }
        return response.json();
    },
    getBatchCalls: async () => {
        const response = await fetch('https://api.retellai.com/list-batch-call', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer key_f549c5287bc89f11a6c792acc2f6',
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch batch calls');
        }
        return response.json();
    }
};
