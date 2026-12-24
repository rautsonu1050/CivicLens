import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const mockDepartments = [
  { _id: 'd1', departmentName: 'Roads & Infrastructure', departmentCode: 'ROADS', openCount: 12, resolvedCount: 42 },
  { _id: 'd2', departmentName: 'Sanitation & Waste', departmentCode: 'SANITATION', openCount: 8, resolvedCount: 31 },
  { _id: 'd3', departmentName: 'Electrical & Lighting', departmentCode: 'ELECTRICAL', openCount: 5, resolvedCount: 19 },
  { _id: 'd4', departmentName: 'Water & Drainage', departmentCode: 'WATER', openCount: 9, resolvedCount: 24 },
  { _id: 'd5', departmentName: 'General Civic Services', departmentCode: 'GENERAL', openCount: 3, resolvedCount: 15 },
];

export const departmentService = {
  async list() {
    if (APP_CONFIG.useMockApi) return mockDepartments;
    const { data } = await api.get('/departments');
    return data?.data?.departments || [];
  },

  async create(payload) {
    if (APP_CONFIG.useMockApi) return payload;
    const { data } = await api.post('/departments', payload);
    return data?.data?.department || data;
  },
};

export default departmentService;