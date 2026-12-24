import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';

const delay = (ms = 750) => new Promise((resolve) => setTimeout(resolve, ms));

export const aiDetectionService = {
  async analyzeImage(file) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return {
        demo: true,
        category: 'pothole',
        confidence: 94,
        severity: 'critical',
        detections: [
          {
            label: 'Pothole / Asphalt Damage',
            confidence: 94,
            bbox: [142, 188, 412, 336],
            severity: 'critical',
          },
          {
            label: 'Road Edge Cracking',
            confidence: 79,
            bbox: [68, 290, 210, 385],
            severity: 'high',
          },
        ],
        explanation:
          'Demo output: surface depression matches pothole patterns. Connect the backend CV model for live inference.',
        potentialDuplicates: 1,
        model: 'CivicLens Vision v2.4 (Demo)',
      };
    }

    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post('/ai/detect', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

export default aiDetectionService;