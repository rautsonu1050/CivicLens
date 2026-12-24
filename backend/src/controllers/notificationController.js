// backend/src/controllers/notificationController.js
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as notificationService from '../services/notificationService.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await notificationService.getUserNotifications(req.user._id);
  res.status(200).json(new ApiResponse(200, { notifications }, 'Notifications retrieved'));
});

export const markAsRead = asyncHandler(async (req, res) => {
  const updated = await notificationService.markNotificationRead(req.params.id, req.user._id);
  if (!updated) throw new ApiError(404, 'Notification not found.');
  res.status(200).json(new ApiResponse(200, { notification: updated }, 'Marked as read'));
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user._id);
  res.status(200).json(new ApiResponse(200, null, 'All notifications marked as read'));
});