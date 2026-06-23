import mongoose from 'mongoose';
import { NOTIFICATION_TYPES } from '../utils/constants.js';

/**
 * Per-recipient notification. Architecture supports future real-time delivery
 * (e.g. emit on create via Socket.IO) and multi-channel fan-out (WhatsApp/SMS)
 * by adding a channels worker that reads unsent rows.
 */
const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: { type: String, enum: NOTIFICATION_TYPES, default: 'general' },
    title: { type: String, required: true },
    message: { type: String, required: true },

    // Deep-link context for the frontend
    link: { type: String },
    entity: {
      kind: { type: String, enum: ['Case', 'Hearing', 'Task', 'Document', 'Inquiry'] },
      id: { type: mongoose.Schema.Types.ObjectId },
    },

    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
