import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

let mockReports = [
  {
    id: 'RPT-1042',
    title: 'Deep pothole near bus stop',
    category: 'pothole',
    location: 'MG Road Junction',
    date: 'Dec 22, 2026',
    status: 'in_progress',
    score: 84,
    update: 'Field crew scheduled repair for tomorrow morning.',
  },
];

export const reportService = {
  async getMyReports(params = {}) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return mockReports;
    }
    const { data } = await api.get('/reports/my-reports', { params });
    return data.data?.reports || [];
  },

  async getReportById(id) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      const found = mockReports.find((r) => r.id === id);
      if (!found) throw { status: 404, message: 'Report not found.' };
      return found;
    }
    const { data } = await api.get(`/reports/${id}`);
    return data.data?.report;
  },

  async createReport(formData) {
    if (APP_CONFIG.useMockApi) {
      await delay(700);
      return {
        reportId: `RPT-${Math.floor(1100 + Math.random() * 8900)}`,
        status: 'submitted',
      };
    }

    const { data } = await api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data?.report;
  },

  async deleteReport(id) {
    if (APP_CONFIG.useMockApi) {
      await delay(300);
      mockReports = mockReports.filter((r) => r.id !== id);
      return { deleted: true };
    }
    const { data } = await api.delete(`/reports/${id}`);
    return data;
  },
};

export default reportService;