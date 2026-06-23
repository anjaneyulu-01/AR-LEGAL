import mongoose from 'mongoose';
import { CASE_STATUS, CASE_TYPES, PRIORITY, COURT_TYPES, CASE_STAGES } from '../utils/constants.js';

/** Embedded timeline entry — an append-only audit of significant case events. */
const timelineEntrySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      enum: ['status', 'note', 'hearing', 'document', 'assignment', 'task', 'general'],
      default: 'general',
    },
    visibleToClient: { type: Boolean, default: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

/** Internal note — never exposed to clients. */
const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const caseSchema = new mongoose.Schema(
  {
    caseNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    title: { type: String, required: [true, 'Case title is required'], trim: true },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'A case must belong to a client'],
      index: true,
    },

    court: { type: String, trim: true },
    courtType: { type: String, enum: COURT_TYPES },
    judge: { type: String, trim: true },
    caseType: { type: String, enum: CASE_TYPES, required: true, index: true },

    // ----- Legal / court particulars -----
    cnrNumber: { type: String, trim: true, uppercase: true }, // eCourts CNR
    actAndSection: { type: String, trim: true }, // e.g. "CPC s.9; IPC s.420"
    stage: { type: String, enum: CASE_STAGES, default: 'Filing' },
    opposingAdvocate: { type: String, trim: true },

    filingDate: { type: Date },
    nextHearingDate: { type: Date, index: true },

    status: {
      type: String,
      enum: CASE_STATUS,
      default: 'New',
      index: true,
    },
    priority: { type: String, enum: PRIORITY, default: 'Medium', index: true },

    description: { type: String, trim: true },

    // Denormalised assignment refs for fast querying ("my cases").
    // The authoritative assignment record lives in CaseAssignment.
    leadLawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    supportingLawyers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    notes: [noteSchema], // internal only
    timeline: [timelineEntrySchema], // client-visible entries filtered at API layer

    opposingParty: { type: String, trim: true },
    valueOfClaim: { type: Number, min: 0 },

    isClosed: { type: Boolean, default: false },
    closedAt: { type: Date },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

/* Compound indexes for the most common dashboard queries */
caseSchema.index({ status: 1, priority: 1 });
caseSchema.index({ leadLawyer: 1, status: 1 });
caseSchema.index({ title: 'text', caseNumber: 'text', description: 'text' });

caseSchema.pre('save', function syncClosedFlag(next) {
  if (this.isModified('status')) {
    this.isClosed = this.status === 'Closed';
    this.closedAt = this.isClosed ? this.closedAt || new Date() : undefined;
  }
  next();
});

// Virtuals for related collections
caseSchema.virtual('hearings', {
  ref: 'Hearing',
  localField: '_id',
  foreignField: 'case',
});
caseSchema.virtual('documents', {
  ref: 'Document',
  localField: '_id',
  foreignField: 'case',
});
caseSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'case',
});

caseSchema.set('toJSON', { virtuals: true });
caseSchema.set('toObject', { virtuals: true });

const Case = mongoose.model('Case', caseSchema);
export default Case;
