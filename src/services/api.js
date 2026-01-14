// Mock API Service
import { v4 as uuidv4 } from 'uuid'; // Need to install uuid or just use Math.random for now if strict on packages. 
// Request said "no external UI frameworks", didn't forbid utility libs. But to be safe I'll use a simple generator.

const generateId = () => Math.random().toString(36).substr(2, 9);

const MOCK_AGENTS = [
    { id: '1', name: 'Customer Support Bot', status: 'Active', language: 'en-US', voice: 'Neural-1', greeting: 'Hello, how can I help you?', created: '2024-01-15T10:00:00Z' },
    { id: '2', name: 'Sales Associate', status: 'Inactive', language: 'en-US', voice: 'Neural-2', greeting: 'Hi! Interested in our products?', created: '2024-02-01T14:30:00Z' },
];

const MOCK_CALLS = [
    { id: '101', agent: 'Customer Support Bot', callerId: '+15550101', duration: '2m 30s', status: 'Completed', timestamp: '2024-03-10T09:15:00Z' },
    { id: '102', agent: 'Sales Associate', callerId: '+15550102', duration: '0m 45s', status: 'Missed', timestamp: '2024-03-10T09:45:00Z' },
    { id: '103', agent: 'Customer Support Bot', callerId: '+15550103', duration: '5m 12s', status: 'Completed', timestamp: '2024-03-10T10:00:00Z' },
];

const MOCK_CONVERSATIONS = [
    { id: '201', callId: '101', transcript: "Agent: Hello... \nUser: Hi, I have an issue..." },
    { id: '202', callId: '103', transcript: "Agent: Hello... \nUser: Refund please..." },
];

export const mockApi = {
    getAgents: () => Promise.resolve([...MOCK_AGENTS]),
    getAgent: (id) => Promise.resolve(MOCK_AGENTS.find(a => a.id === id)),
    createAgent: (data) => {
        const newAgent = { ...data, id: generateId(), created: new Date().toISOString(), status: data.enabled ? 'Active' : 'Inactive' };
        MOCK_AGENTS.push(newAgent); // In-memory persistence
        return Promise.resolve(newAgent);
    },
    updateAgent: (id, data) => {
        const index = MOCK_AGENTS.findIndex(a => a.id === id);
        if (index !== -1) {
            MOCK_AGENTS[index] = { ...MOCK_AGENTS[index], ...data };
            return Promise.resolve(MOCK_AGENTS[index]);
        }
        return Promise.reject('Agent not found');
    },
    getCalls: () => Promise.resolve([...MOCK_CALLS]),
    getConversations: () => Promise.resolve([...MOCK_CONVERSATIONS]),
    getStats: () => Promise.resolve({
        totalAgents: MOCK_AGENTS.length,
        activeCalls: 2, // dynamic mock
        totalCalls: MOCK_CALLS.length,
        errors: 1
    })
};
