import { Incident } from '../models/Incident.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as incidentService from '../services/incidentService.js';

export const listIncidents = asyncHandler(async (req, res) => {
  const data = await incidentService.listIncidents(req.query);
  res.status(200).json(new ApiResponse(200, data, 'Incidents retrieved'));
});

export const getPublicMapIncidents = asyncHandler(async (_req, res) => {
  const rows = await Incident.find({ status: { $ne: 'rejected' } })
    .sort({ priorityScore: -1 })
    .limit(100)
    .select(
      'incidentId category location latitude longitude severity priorityScore status citizenConfirmationCount'
    );

  // Round coordinates to 3 decimals (~110m) to protect exact citizen reporting locations
  const incidents = rows.map((item) => ({
    id: item._id,
    incidentId: item.incidentId,
    category: item.category,
    location: item.location,
    latitude: Number(item.latitude.toFixed(3)),
    longitude: Number(item.longitude.toFixed(3)),
    severity: item.severity,
    priorityScore: item.priorityScore,
    status: item.status,
    citizenConfirmationCount: item.citizenConfirmationCount,
  }));

  res.status(200).json(new ApiResponse(200, { incidents }, 'Public map incidents retrieved'));
});

export const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await incidentService.getIncidentById(req.params.id);
  res.status(200).json(new ApiResponse(200, { incident }, 'Incident details retrieved'));
});

export const updateStatus = asyncHandler(async (req, res) => {
  const incident = await incidentService.updateIncidentStatus(
    req.params.id,
    req.body,
    req.user
  );
  res.status(200).json(new ApiResponse(200, { incident }, 'Incident status updated'));
});

export const assignDepartment = asyncHandler(async (req, res) => {
  const incident = await incidentService.assignDepartment(
    req.params.id,
    req.body,
    req.user
  );
  res.status(200).json(new ApiResponse(200, { incident }, 'Department assigned'));
});

export const addComment = asyncHandler(async (req, res) => {
  const incident = await incidentService.addAuthorityComment(
    req.params.id,
    req.body.text,
    req.user
  );
  res.status(201).json(new ApiResponse(201, { incident }, 'Comment added'));
});

export const confirmIncident = asyncHandler(async (req, res) => {
  const result = await incidentService.confirmIncident(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, result, 'Incident confirmed'));
});