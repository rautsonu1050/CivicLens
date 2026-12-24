import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';

function hasRealCloudinaryConfig() {
  const values = [
    process.env.CLOUDINARY_CLOUD_NAME || '',
    process.env.CLOUDINARY_API_KEY || '',
    process.env.CLOUDINARY_API_SECRET || '',
  ];
  return values.every(
    (v) =>
      v &&
      !v.includes('<') &&
      !v.startsWith('your_') &&
      !v.startsWith('replace_with')
  );
}

if (hasRealCloudinaryConfig()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function detectExtension(buffer, resourceType) {
  if (buffer?.length >= 12) {
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return '.png';
    }
    if (buffer.subarray(8, 12).toString('ascii') === 'WEBP') return '.webp';
    if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') return '.mp4';
    if (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    ) {
      return '.webm';
    }
  }
  return resourceType === 'video' ? '.webm' : '.jpg';
}

export async function uploadBufferToCloudinary(
  buffer,
  folder = 'civiclens/reports',
  resourceType = 'image'
) {
  if (!hasRealCloudinaryConfig()) {
    const safeFolder = folder.replace(/^civiclens\/?/, '') || 'reports';
    const fileName = `${Date.now()}-${crypto.randomUUID()}${detectExtension(
      buffer,
      resourceType
    )}`;
    const relPath = `${safeFolder}/${fileName}`.replace(/\\/g, '/');
    const uploadsRoot = path.resolve(process.cwd(), 'uploads');
    const targetPath = path.join(uploadsRoot, relPath);

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, buffer);

    const baseUrl = (
      process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`
    ).replace(/\/$/, '');

    return {
      url: `${baseUrl}/uploads/${relPath}`,
      publicId: `local/${relPath}`,
      type: resourceType,
    };
  }

  return new Promise((resolve, reject) => {
    const options =
      resourceType === 'video'
        ? { folder, resource_type: 'video' }
        : {
            folder,
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          };

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        type: resourceType,
      });
    });
    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId, resourceType = 'image') {
  if (!publicId) return null;

  if (publicId.startsWith('local/')) {
    const relPath = publicId.slice('local/'.length);
    const targetPath = path.resolve(process.cwd(), 'uploads', relPath);
    await fs.unlink(targetPath).catch(() => {});
    return { result: 'ok' };
  }

  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

export default cloudinary;