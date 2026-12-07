import api from './api';

export const aiService = {
  async getSpendingAnalysis(month, year) {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    const res = await api.post('/ai/analyze', {}, { params });
    return res.data;
  },

  async sendChatMessage(message) {
    const res = await api.post('/ai/chat', { message });
    return res.data;
  }
};
