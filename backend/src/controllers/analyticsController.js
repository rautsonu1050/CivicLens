import { Incident } from '../models/Incident.js';
import { Report } from '../models/Report.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function buildMatchFilter(query) {
  const match = {};
  if (query.category && query.category !== 'all') match.category = query.category;
  if (query.severity && query.severity !== 'all') match.severity = query.severity;
  if (query.status && query.status !== 'all') match.status = query.status;

  if (query.from || query.to) {
    match.createdAt = {};
    if (query.from) match.createdAt.$gte = new Date(query.from);
    if (query.to) match.createdAt.$lte = new Date(query.to);
  }
  return match;
}

export const getPublicStats = asyncHandler(async (_req, res) => {
  const [reportTotal, reportSolved, reportInProgress, incidentTotal, incidentSolved] =
    await Promise.all([
      Report.countDocuments({ status: { $ne: 'rejected' } }),
      Report.countDocuments({ status: 'resolved' }),
      Report.countDocuments({
        status: { $in: ['submitted', 'under_review', 'assigned', 'in_progress'] },
      }),
      Incident.countDocuments({ status: { $ne: 'rejected' } }),
      Incident.countDocuments({ status: 'resolved' }),
    ]);

  const totalReported = Math.max(reportTotal, incidentTotal);
  const totalSolved = Math.max(reportSolved, incidentSolved);
  const inProgress = reportInProgress;
  const resolutionRate =
    totalReported > 0 ? Number(((totalSolved / totalReported) * 100).toFixed(1)) : 0;

  res.status(200).json(
    new ApiResponse(
      200,
      { totalReported, totalSolved, inProgress, resolutionRate },
      'Public civic statistics retrieved'
    )
  );
});

export const getOverview = asyncHandler(async (_req, res) => {
  const [totalIncidents, openIncidents, criticalIncidents, resolvedIncidents] =
    await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: { $nin: ['resolved', 'rejected'] } }),
      Incident.countDocuments({ severity: 'critical', status: { $nin: ['resolved', 'rejected'] } }),
      Incident.countDocuments({ status: 'resolved' }),
    ]);

  const resolutionRate =
    totalIncidents > 0 ? Number(((resolvedIncidents / totalIncidents) * 100).toFixed(1)) : 0;

  res.status(200).json(
    new ApiResponse(
      200,
      { totalIncidents, openIncidents, criticalIncidents, resolvedIncidents, resolutionRate },
      'Analytics overview retrieved'
    )
  );
});

export const getCategoryBreakdown = asyncHandler(async (req, res) => {
  const match = buildMatchFilter(req.query);
  const rows = await Incident.aggregate([
    { $match: match },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $project: { _id: 0, category: '$_id', count: 1 } },
    { $sort: { count: -1 } },
  ]);
  res.status(200).json(new ApiResponse(200, { categories: rows }, 'Category breakdown retrieved'));
});

export const getSeverityBreakdown = asyncHandler(async (req, res) => {
  const match = buildMatchFilter(req.query);
  const rows = await Incident.aggregate([
    { $match: match },
    { $group: { _id: '$severity', count: { $sum: 1 } } },
    { $project: { _id: 0, severity: '$_id', count: 1 } },
  ]);
  res.status(200).json(new ApiResponse(200, { severities: rows }, 'Severity breakdown retrieved'));
});

export const getHotspots = asyncHandler(async (req, res) => {
  const match = buildMatchFilter(req.query);

  // Cluster incidents into ~1.1km grid cells (2 decimal places) for density & hotspot analysis
  const hotspots = await Incident.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          latCell: { $round: ['$latitude', 2] },
          lngCell: { $round: ['$longitude', 2] },
        },
        count: { $sum: 1 },
        unresolvedCount: {
          $sum: {
            $cond: [{ $in: ['$status', ['resolved', 'rejected']] }, 0, 1],
          },
        },
        avgPriority: { $avg: '$priorityScore' },
      },
    },
    {
      $project: {
        _id: 0,
        latitude: '$_id.latCell',
        longitude: '$_id.lngCell',
        count: 1,
        unresolvedCount: 1,
        avgPriority: { $round: ['$avgPriority', 1] },
      },
    },
    { $sort: { unresolvedCount: -1, count: -1 } },
    { $limit: 50 },
  ]);

  res.status(200).json(new ApiResponse(200, { hotspots }, 'Geospatial hotspots retrieved'));
});