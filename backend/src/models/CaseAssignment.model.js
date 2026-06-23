import mongoose from 'mongoose';
import { ASSIGNMENT_ROLE } from '../utils/constants.js';

/**
 * Authoritative assignment record linking a staff User to a Case.
 * One lead + many supporting per case. Used for workload analytics and the
 * reassignment audit trail. The Case document keeps denormalised copies
 * (leadLawyer / supportingLawyers) for fast list queries.
 */
const caseAssignmentSchema = new mongoose.Schema(
  {
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
      index: true,
    },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: { type: String, enum: ASSIGNMENT_ROLE, default: 'supporting' },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    unassignedAt: { type: Date },
  },
  { timestamps: true }
);

// A staff member holds at most one active assignment row per case.
caseAssignmentSchema.index(
  { case: 1, staff: 1, isActive: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
caseAssignmentSchema.index({ staff: 1, isActive: 1 });

const CaseAssignment = mongoose.model('CaseAssignment', caseAssignmentSchema);
export default CaseAssignment;
