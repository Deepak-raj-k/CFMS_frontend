
import api from './api';

export const feedbackApi = {
    getAllFeedbacks: async () => {
        return api.get('/feedbacks');
    },
    deleteFeedback: async (id) => {
        return api.delete(`/feedbacks/${id}`);
    }
};
