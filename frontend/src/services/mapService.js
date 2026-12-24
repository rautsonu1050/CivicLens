import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const mockMarkers = [
  { id: 'INC-2048', title: 'MG Road Pothole', category: 'pothole', priority: 'critical', status: 'in_progress', score: 86, lat: 28.618, lng: 77.213, confirmations: 14 },
  { id: 'INC-2047', title: 'Block B Water Leak', category: 'water_leakage', priority: 'critical', status: 'assigned', score: 82, lat: 28.625, lng: 77.224, confirmations: 18 },
  { id: 'INC-2046', title: 'Underpass Drain Block', category: 'drainage', priority: 'high', status: 'under_review', score: 78, lat: 28.609, lng: 77.202, confirmations: 11 },
  { id: 'INC-2045', title: 'Market Gate Garbage', category: 'garbage', priority: 'high', status: 'submitted', score: 72, lat: 28.605, lng: 77.219, confirmations: 9 },
];

export const mapService = {
  async getIssueMarkers(params = {}) {
    if (APP_CONFIG.useMockApi) return mockMarkers;
    const { data } = await api.get('/map/issues', { params });
    return data;
  },
};

export default mapService;