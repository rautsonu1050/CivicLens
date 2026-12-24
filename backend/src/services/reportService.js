import crypto from 'crypto';
import { Report } from '../models/Report.js';
import { Incident } from '../models/Incident.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from '../config/cloudinary.js';
import { detectImageBuffer } from './aiService.js';
import { computeIncidentPriority } from './priorityService.js';

function generateReportId() {
  return `RPT-${crypto.randomInt(1000, 9999)}-${Date.now().toString().slice(-4)}`;
}

function generateIncidentId() {
  return `INC-${crypto.randomInt(1000, 9999)}-${Date.now().toString().slice(-4)}`;
}

function mapAIClassToCategory(rawClass, streetlight) {
  if (rawClass === 'pothole' || rawClass === 'road_crack') return 'pothole';
  if (rawClass === 'garbage_overflow') return 'garbage';
  if (rawClass === 'damaged_footpath') return 'footpath';
  if (rawClass === 'drainage_issue') return 'drainage';
  if (rawClass === 'water_leakage') return 'water_leakage';
  if (streetlight?.label?.includes('not_working')) return 'streetlight';
  return null;
}

export async function createReport({ user, body, files = [], file }) {
  const incomingFiles = files.length > 0 ? files : file ? [file] : [];
  if (incomingFiles.length === 0) {
    throw new ApiError(400, 'Please attach at least one photo or video.');
  }

  const uploadedMedia = await Promise.all(
    incomingFiles.map((item) => {
      const resourceType = item.mimetype.startsWith('video/') ? 'video' : 'image';
      return uploadBufferToCloudinary(item.buffer, 'civiclens/reports', resourceType);
    })
  );

  const firstImageMedia = uploadedMedia.find((m) => m.type === 'image');
  const firstVideoMedia = uploadedMedia.find((m) => m.type === 'video');
  const firstImageFile = incomingFiles.find((f) => f.mimetype.startsWith('image/'));

  let aiAnalysis = { status: 'pending' };
  let visualSeverityScore = 50;

  if (firstImageFile) {
    try {
      const aiRes = await detectImageBuffer(
        firstImageFile.buffer,
        firstImageFile.mimetype,
        firstImageFile.originalname,
        body.category
      );
      const detections = aiRes?.detections || [];
      const topDet = detections[0];
      const detectedCat = mapAIClassToCategory(
        topDet?.class,
        aiRes?.streetlight_classification
      );

      if (typeof aiRes?.severity?.score === 'number') {
        visualSeverityScore = aiRes.severity.score;
      }

      aiAnalysis = {
        status: 'completed',
        detectedCategory: detectedCat || body.category,
        confidence: topDet?.confidence ?? aiRes?.streetlight_classification?.confidence ?? 0,
        severity: aiRes?.severity?.category || 'low',
        explanation: aiRes?.severity?.explanation || '',
        detections,
        model: aiRes?.model_info?.model_version || 'civiclens-cv-v2.0',
      };
    } catch {
      aiAnalysis = { status: 'pending' };
    }
  }

  const priority = await computeIncidentPriority({
    severity: visualSeverityScore,
    damageExtent: visualSeverityScore,
  });

  const report = await Report.create({
    reportId: generateReportId(),
    citizenId: user._id,
    imageUrl: firstImageMedia?.url || '',
    imagePublicId: firstImageMedia?.publicId || '',
    videoUrl: firstVideoMedia?.url || '',
    media: uploadedMedia,
    category: body.category,
    description: body.description,
    notes: body.notes || '',
    location: body.location,
    latitude: body.latitude,
    longitude: body.longitude,
    geoLocation: {
      type: 'Point',
      coordinates: [body.longitude, body.latitude],
    },
    aiAnalysis,
    status: 'submitted',
  });

  const incident = await Incident.create({
    incidentId: generateIncidentId(),
    category: body.category,
    description: body.description,
    location: body.location,
    latitude: body.latitude,
    longitude: body.longitude,
    geoLocation: {
      type: 'Point',
      coordinates: [body.longitude, body.latitude],
    },
    evidenceImages: uploadedMedia.map((m) => ({ url: m.url, publicId: m.publicId })),
    relatedReports: [report._id],
    severity: ['critical', 'high', 'medium', 'low'].includes(priority.severity)
      ? priority.severity
      : 'medium',
    priorityScore: priority.priorityScore,
    priorityFactors: {
      severity: visualSeverityScore,
      damageExtent: visualSeverityScore,
      reportFrequency: 10,
      locationImportance: 50,
      citizenConfirmations: 0,
      explanation: priority.priorityFactors?.explanation || '',
    },
    status: 'submitted',
    auditLog: [
      {
        action: 'REPORT_CREATED',
        actorId: user._id,
        details: `Created from citizen report ${report.reportId}`,
      },
    ],
  });

  report.incidentId = incident._id;
  await report.save();

  await Notification.create({
    userId: user._id,
    type: 'status',
    title: `Report ${report.reportId} Submitted`,
    message: `Your ${body.category.replace('_', ' ')} report at ${body.location} is queued for review.`,
    relatedReport: report._id,
    relatedIncident: incident._id,
  }).catch(() => {});

  return report;
}

export async function getCitizenReports(citizenId, query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = { citizenId };
  if (query.category && query.category !== 'all') filter.category = query.category;
  if (query.status && query.status !== 'all') filter.status = query.status;

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ reportId: regex }, { description: regex }, { location: regex }];
  }

  const sortOrder = query.sort === 'oldest' ? 1 : -1;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ submittedAt: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate('incidentId', 'incidentId status priorityScore'),
    Report.countDocuments(filter),
  ]);

  return {
    reports,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getReportById(id, user) {
  const report = await Report.findById(id).populate(
    'incidentId',
    'incidentId status priorityScore assignedDepartment'
  );
  if (!report) {
    throw new ApiError(404, 'Report not found.');
  }

  const isOwner = report.citizenId.toString() === user._id.toString();
  if (!isOwner && user.role !== 'authority') {
    throw new ApiError(403, 'You do not have permission to view this report.');
  }

  return report;
}

export async function updateReport(id, user, updates) {
  const report = await Report.findById(id);
  if (!report) {
    throw new ApiError(404, 'Report not found.');
  }

  if (report.citizenId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own reports.');
  }

  if (report.status !== 'submitted') {
    throw new ApiError(400, 'Reports can only be edited while in Submitted status.');
  }

  Object.assign(report, updates);
  await report.save();
  return report;
}

export async function deleteReport(id, user) {
  const report = await Report.findById(id);
  if (!report) {
    throw new ApiError(404, 'Report not found.');
  }

  if (report.citizenId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own reports.');
  }

  if (report.status !== 'submitted') {
    throw new ApiError(400, 'Reports already under review cannot be deleted.');
  }

  if (report.incidentId) {
    await Incident.deleteOne({
      _id: report.incidentId,
      status: 'submitted',
      relatedReports: { $size: 1 },
    }).catch(() => {});
  }

  if (Array.isArray(report.media) && report.media.length > 0) {
    await Promise.all(
      report.media.map((m) => deleteFromCloudinary(m.publicId, m.type).catch(() => {}))
    );
  } else if (report.imagePublicId) {
    await deleteFromCloudinary(report.imagePublicId).catch(() => {});
  }

  await report.deleteOne();
}