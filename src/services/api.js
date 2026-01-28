
import axios from 'axios';

// Default base URL for NestJS backend
export const API_URL = import.meta.env.VITE_API_BACKEND_URL;
// export const API_URL = 'http://localhost:3056/api';
// export const API_URL = 'http://4.240.114.39:3066/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Handle Errors (e.g., 401 Unauthorized)
api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    async (error) => {
        const originalRequest = error.config;

        // If error is 401 and we haven't tried to refresh yet
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            const isLoginRequest = originalRequest.url && (
                originalRequest.url.includes('/auth/login') ||
                originalRequest.url.includes('/auth/login-email')
            );

            if (isLoginRequest) {
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (!refreshToken) {
                    throw new Error('No refresh token');
                }

                // Call refresh endpoint
                // We use axios directly to avoid interceptor loop, or create a separate instance
                // But here we can just use the base URL
                const response = await axios.post(`${API_URL}/auth/refresh-token`, {
                    refreshToken: refreshToken
                });

                // Extract new token
                const newAccessToken = response.data?.data?.accessToken;

                if (newAccessToken) {
                    // Update storage
                    localStorage.setItem('auth_token', newAccessToken);

                    // Update header for original request
                    originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

                    // Retry original request
                    return api(originalRequest);
                }
            } catch (refreshError) {
                console.error("Token refresh failed:", refreshError);
                // Clear storage and redirect to login
                localStorage.clear();
                window.location.href = '/signin';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
