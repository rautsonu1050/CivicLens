import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const mockIncidents = [
  {
    id: 'INC-2048',
    incidentId: 'INC-2048',
    title: 'Deep Pothole on MG Road',
    description: 'Deep Pothole on MG Road',
    category: 'pothole',
    location: 'MG Road Junction',
    status: 'in_progress',
    severity: 'critical',
    priorityScore: 86,
    latitude: 11.079,
    longitude: 77.142,
    citizenConfirmationCount: 14,
  },
];

export const incidentService = {
  async list(params = {}) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return mockIncidents;
    }
    const { data } = await api.get('/incidents', { params });
    return data.data?.incidents || [];
  },

  async listWithPagination(params = {}) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return {
        incidents: mockIncidents,
        pagination: { page: 1, limit: 20, total: mockIncidents.length, totalPages: 1 },
      };
    }
    const { data } = await api.get('/incidents', { params });
    return data.data || { incidents: [], pagination: { page: 1, total: 0, totalPages: 1 } };
  },

  async getPublicMap() {
    if (APP_CONFIG.useMockApi) {
      await delay(300);
      return mockIncidents;
    }
    const { data } = await api.get('/incidents/public-map');
    return data.data?.incidents || [];
  },

  async getById(id) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      const found = mockIncidents.find((i) => i.id === id);
      if (!found) throw { status: 404, message: 'Incident not found.' };
      return found;
    }
    const { data } = await api.get(`/incidents/${id}`);
    return data.data?.incident || data;
  },

  async updateStatus(id, payload) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return { id, ...payload };
    }
    const { data } = await api.patch(`/incidents/${id}/status`, payload);
    return data.data?.incident || data;
  },

  async assignDepartment(id, payload) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return { id, ...payload };
    }
    const { data } = await api.patch(`/incidents/${id}/assign`, payload);
    return data.data?.incident || data;
  },

  async addComment(id, payload) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return { id, ...payload };
    }
    const { data } = await api.post(`/incidents/${id}/comments`, payload);
    return data.data?.incident || data;
  },

  async confirmPresence(id) {
    if (APP_CONFIG.useMockApi) {
      await delay(300);
      const item = mockIncidents.find((i) => i.id === id);
      if (item) item.citizenConfirmationCount += 1;
      return item || { id };
    }
    const { data } = await api.post(`/incidents/${id}/confirm`);
    return data.data || data;
  },
};

export default incidentService;