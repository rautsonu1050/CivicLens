import { Notification } from '../models/Notification.js';

export async function createNotification(payload) {
  return Notification.create(payload);
}

export async function getUserNotifications(userId) {
  return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
}

export async function markNotificationRead(id, userId) {
  return Notification.findOneAndUpdate(
    { _id: id, userId },
    { $set: { isRead: true } },
    { new: true }
  );
}

export async function markAllRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
}