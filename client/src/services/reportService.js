import api from './api';

export const reportService = {
  async getReports(month, year) {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    const res = await api.get('/reports', { params });
    return res.data;
  }
};
