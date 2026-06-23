import mongoose from 'mongoose';
import { ACTIVITY_ACTIONS } from '../utils/constants.js';

/** Firm-wide audit trail powering the admin "Recent Activities" feed. */
const activityLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    action: { type: String, enum: ACTIVITY_ACTIONS, required: true },
    entityKind: {
      type: String,
      enum: ['Case', 'Client', 'User', 'Hearing', 'Task', 'Document', 'Inquiry', 'Auth'],
      required: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    message: { type: String, required: true },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ entityKind: 1, entityId: 1, createdAt: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
