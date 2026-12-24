import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as reportService from '../services/reportService.js';

export const createReport = asyncHandler(async (req, res) => {
  const files = [
    ...(req.files?.media || []),
    ...(req.files?.image || []),
    ...(req.file ? [req.file] : []),
  ];

  const report = await reportService.createReport({
    user: req.user,
    body: req.body,
    files,
  });
  res.status(201).json(new ApiResponse(201, { report }, 'Report submitted successfully'));
});

export const getMyReports = asyncHandler(async (req, res) => {
  const data = await reportService.getCitizenReports(req.user._id, req.query);
  res.status(200).json(new ApiResponse(200, data, 'Reports retrieved'));
});

export const getReportById = asyncHandler(async (req, res) => {
  const report = await reportService.getReportById(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, { report }, 'Report details retrieved'));
});

export const updateReport = asyncHandler(async (req, res) => {
  const report = await reportService.updateReport(req.params.id, req.user, req.body);
  res.status(200).json(new ApiResponse(200, { report }, 'Report updated'));
});

export const deleteReport = asyncHandler(async (req, res) => {
  await reportService.deleteReport(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, null, 'Report deleted'));
});