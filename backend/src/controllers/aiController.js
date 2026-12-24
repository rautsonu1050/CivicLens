import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { checkAIHealth, detectImageBuffer } from '../services/aiService.js';

export const getAIStatus = asyncHandler(async (_req, res) => {
  const status = await checkAIHealth();
  res.status(200).json(new ApiResponse(200, status, 'AI engine status checked'));
});

export const analyzeImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload an image file.');
  }

  try {
    const result = await detectImageBuffer(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname,
      req.body?.category || ''
    );
    res.status(200).json(new ApiResponse(200, result, 'AI analysis completed'));
  } catch (err) {
    res.status(503).json(
      new ApiResponse(
        503,
        { status: 'unavailable', error: err.message },
        'AI engine is temporarily unavailable. Your report can still be submitted.'
      )
    );
  }
});