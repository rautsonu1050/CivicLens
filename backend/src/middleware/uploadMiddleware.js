import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MEDIA_MIME_TYPES = [
  ...IMAGE_MIME_TYPES,
  'video/mp4',
  'video/webm',
  'video/quicktime',
];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MEDIA_BYTES = 50 * 1024 * 1024; // 50 MB for videos

const storage = multer.memoryStorage();

function imageFilter(_req, file, cb) {
  if (!IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new ApiError(400, 'Unsupported image format. Please upload JPEG, PNG, or WebP.')
    );
  }
  cb(null, true);
}

function mediaFilter(_req, file, cb) {
  if (!MEDIA_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new ApiError(
        400,
        'Unsupported media format. Upload JPEG/PNG/WebP images or MP4/WebM/MOV videos.'
      )
    );
  }
  cb(null, true);
}

export const uploadSingleImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: MAX_IMAGE_BYTES },
}).single('image');

export const uploadEvidenceMedia = multer({
  storage,
  fileFilter: mediaFilter,
  limits: { fileSize: MAX_MEDIA_BYTES },
}).fields([
  { name: 'media', maxCount: 6 },
  { name: 'image', maxCount: 1 },
]);