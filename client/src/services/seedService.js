import api from './api';

export const seedService = {
  async seedDemoData() {
    const res = await api.post('/seed/sample');
    return res.data;
  }
};
