
import api from './api';

export const logsApi = {
    getAuditLogs: async (userId) => {
        return api.get('/audit-logs', { params: { userId } });
    }
};
