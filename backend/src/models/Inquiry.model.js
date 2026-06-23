import mongoose from 'mongoose';
import { INQUIRY_STATUS } from '../utils/constants.js';

/**
 * CRM lead captured from the public website (Contact / Consultation Booking).
 * Progresses through the sales pipeline and can be converted into a Client.
 */
const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    phone: { type: String, required: [true, 'Phone is required'], trim: true },
    email: { type: String, lowercase: true, trim: true },
    subject: { type: String, trim: true },
    inquiry: { type: String, required: [true, 'Message is required'], trim: true },

    // Consultation booking specifics (optional)
    practiceArea: { type: String, trim: true },
    preferredDate: { type: Date },
    source: { type: String, enum: ['Contact', 'Consultation', 'Other'], default: 'Contact' },

    status: { type: String, enum: INQUIRY_STATUS, default: 'New', index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    internalNotes: { type: String, trim: true },

    convertedClient: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  },
  { timestamps: true }
);

inquirySchema.index({ status: 1, createdAt: -1 });

const Inquiry = mongoose.model('Inquiry', inquirySchema);
export default Inquiry;
