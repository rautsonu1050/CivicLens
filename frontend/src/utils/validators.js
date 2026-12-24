import { APP_CONFIG } from '../constants/config.js';

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validateImageFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (!APP_CONFIG.upload.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${APP_CONFIG.upload.allowedExtensions}`,
    };
  }
  if (file.size > APP_CONFIG.upload.maxFileSizeBytes) {
    return {
      valid: false,
      error: `File exceeds ${APP_CONFIG.upload.maxFileSizeMB} MB limit.`,
    };
  }
  return { valid: true, error: null };
}