
import api from './api';

export const authApi = {
    login: async (email, password) => {
        // Backend expects POST /api/auth/login
        // Adjust payload strictly to what backend expects. usually { email, password }
        const response = await api.post('/auth/login-email', { email, password });
        return response;
    },

    getProfile: async () => {
        // Backend expects GET /api/auth/profile
        const response = await api.get('/auth/profile');
        return response;
    },

    createUser: async (userData) => {
        // POST /api/auth/create-user
        const response = await api.post('/auth/create-user', userData);
        return response;
    },

    getUserData: async (userId) => {
        const response = await api.get(`/auth/user-data/${userId}`);
        return response;
    },

    updateUsername: async (userId, username) => {
        const response = await api.patch(`/auth/user-data/${userId}/username`, { username });
        return response;
    },

    sendOtp: async (email) => {
        const response = await api.post('/otp/send', { email });
        return response;
    },

    updatePassword: async (data) => {
        // data = { email, otp, password }
        const response = await api.patch('/auth/user-data/password', data);
        return response;
    },

    // Keep legacy method names if compatible or necessary, but main flows use above
    // The UI currently calls `login`.
};
