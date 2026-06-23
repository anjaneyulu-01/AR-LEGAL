import Notification from '../models/Notification.model.js';
import logger from '../utils/logger.js';

/**
 * Create one or many notifications. Central choke point so future channels
 * (real-time socket emit, WhatsApp, SMS, email) can be wired in one place.
 */
export const notify = async ({ recipients, type, title, message, link, entity, createdBy }) => {
  const ids = (Array.isArray(recipients) ? recipients : [recipients]).filter(Boolean);
  if (!ids.length) return [];

  try {
    const docs = ids.map((recipient) => ({
      recipient,
      type,
      title,
      message,
      link,
      entity,
      createdBy,
    }));
    const created = await Notification.insertMany(docs);

    // TODO future: emit real-time event + dispatch WhatsApp/SMS workers here.
    return created;
  } catch (err) {
    logger.warn(`Failed to create notifications: ${err.message}`);
    return [];
  }
};

export const markRead = (notificationId, userId) =>
  Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

export const markAllRead = (userId) =>
  Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
