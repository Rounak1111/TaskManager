import api from './api.js';

export const dashboardService = {
  getStats: () => api.get('/dashboard'),
  getTaskStats: () => api.get('/dashboard/stats'),
};
