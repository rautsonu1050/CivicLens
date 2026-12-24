import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export const analyticsService = {
  async getPublicStats() {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return {
        totalReported: 1284,
        totalSolved: 1092,
        inProgress: 192,
        resolutionRate: 85.0,
      };
    }
    const { data } = await api.get('/analytics/public-stats');
    return data?.data || data;
  },

  async getOverview() {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return {
        totalIncidents: 1284,
        openIncidents: 192,
        criticalIncidents: 18,
        resolvedIncidents: 1092,
        resolutionRate: 85.0,
      };
    }
    const { data } = await api.get('/analytics/overview');
    return data?.data || data;
  },

  async getCategoryBreakdown(params = {}) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return [
        { category: 'pothole', count: 48 },
        { category: 'garbage', count: 36 },
        { category: 'drainage', count: 31 },
        { category: 'streetlight', count: 24 },
        { category: 'water_leakage', count: 19 },
      ];
    }
    const { data } = await api.get('/analytics/categories', { params });
    return data?.data?.categories || [];
  },

  async getSeverityBreakdown(params = {}) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return [
        { severity: 'critical', count: 18 },
        { severity: 'high', count: 46 },
        { severity: 'medium', count: 82 },
        { severity: 'low', count: 46 },
      ];
    }
    const { data } = await api.get('/analytics/severities', { params });
    return data?.data?.severities || [];
  },

  async getHotspots(params = {}) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return [];
    }
    const { data } = await api.get('/analytics/hotspots', { params });
    return data?.data?.hotspots || [];
  },
};

export default analyticsService;