
import api from './api';

export const retellApi = {
    generateAgent: async (payload) => {
        // Expected payload: { eventTitle, agentName, orgName, maxCallDuration, whoStarts, voice, voiceMailMessage, callerData, completeMessage }
        return api.post('/retell/generate', payload);
    },
    getLlm: async (llmId) => {
        return api.get(`/retell/llm/${llmId}`);
    },
    startBatchCall: async (payload) => {
        return api.post('/retell/start-batch-call', payload);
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
    }
};
