import mongoose from 'mongoose';
import { HEARING_OUTCOME } from '../utils/constants.js';

const hearingSchema = new mongoose.Schema(
  {
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
      index: true,
    },
    court: { type: String, trim: true },
    date: { type: Date, required: [true, 'Hearing date is required'], index: true },
    time: { type: String, trim: true }, // e.g. "10:30 AM"
    purpose: { type: String, trim: true },

    assignedStaff: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    notes: { type: String, trim: true }, // internal hearing notes
    outcome: { type: String, enum: HEARING_OUTCOME, default: 'Pending' },
    nextDate: { type: Date },

    reminderSent: { type: Boolean, default: false },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

hearingSchema.index({ date: 1, outcome: 1 });
hearingSchema.index({ case: 1, date: -1 });

const Hearing = mongoose.model('Hearing', hearingSchema);
export default Hearing;
