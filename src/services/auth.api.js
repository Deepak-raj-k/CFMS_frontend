// Mock Auth API Service

export const authApi = {
    login: (email, password) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Mock Credentials
                if (email === 'admin@voiceadmin.com' && password === 'admin123') {
                    resolve({
                        user: { id: '1', name: 'Admin User', email },
                        token: 'mock-jwt-token-12345'
                    });
                } else {
                    reject({ message: 'Invalid credentials. Try admin@voiceadmin.com / admin123' });
                }
            }, 1000);
        });
    },

    register: (data) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (data.email === 'exist@test.com') {
                    reject({ message: 'Email already exists' });
                } else {
                    resolve({
                        user: { id: '2', ...data },
                        token: 'mock-jwt-token'
                    });
                }
            }, 1500);
        });
    },

    forgotPassword: (email) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ message: 'If an account exists, a reset email has been sent.' });
            }, 1000);
        });
    }
};
