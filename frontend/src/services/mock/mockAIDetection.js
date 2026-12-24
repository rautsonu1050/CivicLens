export const MOCK_AI_DETECTION = {
  demo: true,
  category: 'pothole',
  confidence: 94,
  severity: 'critical',
  detections: [
    { label: 'Pothole / Asphalt Damage', confidence: 94, bbox: [142, 188, 412, 336], severity: 'critical' },
    { label: 'Road Edge Cracking', confidence: 79, bbox: [68, 290, 210, 385], severity: 'high' },
  ],
  model: 'CivicLens Vision v2.4 (Demo)',
};