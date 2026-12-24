// backend/src/controllers/feedbackController.js
import { AIFeedback } from '../models/AIFeedback.js';
import { Report } from '../models/Report.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const { reportId, outcome, correctedCategory, correctedSeverity, notes, approvedForTraining } =
    req.body;

  const report = await Report.findById(reportId);
  if (!report) throw new ApiError(404, 'Report not found.');

  const feedback = await AIFeedback.create({
    reportId: report._id,
    reviewerId: req.user._id,
    outcome,
    predictedCategory: report.aiAnalysis?.detectedCategory || report.category,
    correctedCategory: correctedCategory || '',
    predictedSeverity: report.aiAnalysis?.severity || '',
    correctedSeverity: correctedSeverity || '',
    notes: notes || '',
    approvedForTraining: Boolean(approvedForTraining),
  });

  res.status(201).json(new ApiResponse(201, { feedback }, 'AI feedback recorded'));
});

export const exportApprovedDataset = asyncHandler(async (_req, res) => {
  const rows = await AIFeedback.find({ approvedForTraining: true })
    .populate('reportId', 'reportId imageUrl category aiAnalysis')
    .sort({ createdAt: -1 })
    .limit(500);

  res.status(200).json(
    new ApiResponse(200, { count: rows.length, samples: rows }, 'Approved dataset samples exported')
  );
});