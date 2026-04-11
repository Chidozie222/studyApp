import axios from 'axios';

// Replace with your local machine's IP address if testing on a physical device
const API_BASE_URL = 'http://192.168.121.44:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const topicService = {
  generateTopic: async (topic) => {
    const response = await api.post('/topic', { topic });
    return response.data;
  },
  getTopic: async (id) => {
    const response = await api.get(`/topic/${id}`);
    return response.data;
  },
};

export const questionService = {
  generateQuestions: async (topicId, count = 10) => {
    const response = await api.post('/questions/generate', { topicId, count });
    return response.data;
  },
  getQuestions: async (topicId) => {
    const response = await api.get(`/questions/${topicId}`);
    return response.data;
  },
};

export default api;
