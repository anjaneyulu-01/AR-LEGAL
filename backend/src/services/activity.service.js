import ActivityLog from '../models/ActivityLog.model.js';
import logger from '../utils/logger.js';

/**
 * Record an audit-trail entry. Fire-and-forget: logging must never break the
 * primary request, so failures are swallowed with a warning.
 */
export const logActivity = async ({ actor, action, entityKind, entityId, message, meta }) => {
  try {
    await ActivityLog.create({ actor, action, entityKind, entityId, message, meta });
  } catch (err) {
    logger.warn(`Failed to write activity log: ${err.message}`);
  }
};

export const getRecentActivity = (limit = 20) =>
  ActivityLog.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('actor', 'name role photo')
    .lean();
