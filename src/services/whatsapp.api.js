import axios from 'axios';

// Dedicated axios instance for WhatsApp service
const whatsappService = axios.create({
    baseURL: 'http://localhost:7001/whatsapp',
    headers: {
        'Content-Type': 'application/json',
    }
});

export const whatsappApi = {
    getTemplates: async (limit = 100) => {
        return whatsappService.get(`/templates?limit=${limit}`);
    },

    uploadMedia: async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        return whatsappService.post('/media/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};
