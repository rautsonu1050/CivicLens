export const APP_CONFIG = {
  name: 'CivicLens',
  tagline: 'See the Problem. Report the Change.',
  version: '1.0.0',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  defaultMapCenter: [28.6139, 77.209],
  defaultMapZoom: 12,
  upload: {
    maxFileSizeMB: 10,
    maxFileSizeBytes: 10 * 1024 * 1024,
    maxImages: 5,
    maxVideoSizeMB: 50,
    maxVideoSizeBytes: 50 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedVideoTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    allowedExtensions: '.jpg, .jpeg, .png, .webp',
  },
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 20, 50],
  },
  storageKeys: {
    authToken: 'civiclens_auth_token',
    user: 'civiclens_user',
    theme: 'civiclens_theme',
  },
};