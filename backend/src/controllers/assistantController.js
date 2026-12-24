import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateAssistantReply } from '../services/assistantService.js';

export const chat = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    throw new ApiError(400, 'Message text is required.');
  }

  const result = await generateAssistantReply({ message, user: req.user });
  res.status(200).json(new ApiResponse(200, result, 'Assistant response generated'));
});