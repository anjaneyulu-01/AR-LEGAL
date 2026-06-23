import Notification from '../models/Notification.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { markRead, markAllRead } from '../services/notification.service.js';

/** GET /notifications — current user's notifications */
export const listNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parseListQuery(req.query);
  const filter = { recipient: req.user._id };
  if (req.query.unread === 'true') filter.isRead = false;

  const [items, total, unread] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);
  return ok(res, items, 'Notifications', { ...buildMeta({ page, limit, total }), unread });
});

/** GET /notifications/unread-count */
export const unreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  return ok(res, { count }, 'Unread count');
});

/** PATCH /notifications/:id/read */
export const readOne = asyncHandler(async (req, res) => {
  const n = await markRead(req.params.id, req.user._id);
  if (!n) throw ApiError.notFound('Notification not found');
  return ok(res, n, 'Marked as read');
});

/** PATCH /notifications/read-all */
export const readAll = asyncHandler(async (req, res) => {
  await markAllRead(req.user._id);
  return ok(res, null, 'All notifications marked as read');
});

/** DELETE /notifications/:id */
export const removeNotification = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
  if (!n) throw ApiError.notFound('Notification not found');
  return ok(res, null, 'Notification deleted');
});
