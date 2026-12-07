import api from './api';

export const budgetService = {
  async getBudget(month, year) {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    const res = await api.get('/budget', { params });
    return res.data;
  },

  async setBudget(data) {
    const res = await api.post('/budget', data);
    return res.data;
  },

  async getAllBudgets() {
    const res = await api.get('/budget/all');
    return res.data;
  }
};
