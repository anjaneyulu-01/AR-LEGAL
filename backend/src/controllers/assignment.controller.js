import Case from '../models/Case.model.js';
import CaseAssignment from '../models/CaseAssignment.model.js';
import User from '../models/User.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok } from '../utils/ApiResponse.js';
import { logActivity } from '../services/activity.service.js';
import { notify } from '../services/notification.service.js';

/** Re-sync the denormalised lead/supporting refs on the Case from active assignments. */
const syncCaseAssignees = async (caseId) => {
  const active = await CaseAssignment.find({ case: caseId, isActive: true }).lean();
  const lead = active.find((a) => a.role === 'lead');
  const supporting = active.filter((a) => a.role === 'supporting').map((a) => a.staff);
  await Case.findByIdAndUpdate(caseId, {
    leadLawyer: lead ? lead.staff : undefined,
    supportingLawyers: supporting,
  });
};

/**
 * POST /cases/:id/assign  (ADMIN)
 * Body: { leadLawyer, supportingLawyers: [] }
 * Replaces the full active assignment set for the case.
 */
export const assignCase = asyncHandler(async (req, res) => {
  const { leadLawyer, supportingLawyers = [] } = req.body;
  const caseDoc = await Case.findById(req.params.id);
  if (!caseDoc) throw ApiError.notFound('Case not found');
  if (!leadLawyer) throw ApiError.badRequest('A lead lawyer is required');

  const allStaffIds = [leadLawyer, ...supportingLawyers];
  const validStaff = await User.countDocuments({
    _id: { $in: allStaffIds },
    role: { $in: ['admin', 'staff'] },
    isActive: true,
  });
  if (validStaff !== new Set(allStaffIds.map(String)).size) {
    throw ApiError.badRequest('One or more assignees are invalid staff members');
  }

  // Deactivate existing assignments, then create fresh ones.
  await CaseAssignment.updateMany(
    { case: caseDoc._id, isActive: true },
    { isActive: false, unassignedAt: new Date() }
  );

  const rows = [
    { case: caseDoc._id, staff: leadLawyer, role: 'lead', assignedBy: req.user._id },
    ...supportingLawyers
      .filter((s) => String(s) !== String(leadLawyer))
      .map((s) => ({ case: caseDoc._id, staff: s, role: 'supporting', assignedBy: req.user._id })),
  ];
  await CaseAssignment.insertMany(rows);
  await syncCaseAssignees(caseDoc._id);

  caseDoc.timeline.push({
    title: 'Case assigned',
    type: 'assignment',
    visibleToClient: false,
    by: req.user._id,
  });
  await caseDoc.save();

  await logActivity({
    actor: req.user._id,
    action: 'assigned',
    entityKind: 'Case',
    entityId: caseDoc._id,
    message: `${req.user.name} assigned case ${caseDoc.caseNumber}`,
  });

  // Notify every assignee.
  await notify({
    recipients: allStaffIds,
    type: 'case_assigned',
    title: 'New case assigned',
    message: `You have been assigned to case ${caseDoc.caseNumber} - ${caseDoc.title}`,
    entity: { kind: 'Case', id: caseDoc._id },
    link: `/app/cases/${caseDoc._id}`,
    createdBy: req.user._id,
  });

  const updated = await Case.findById(caseDoc._id)
    .populate('leadLawyer', 'name designation photo')
    .populate('supportingLawyers', 'name designation photo');
  return ok(res, updated, 'Case assigned');
});

/** GET /cases/:id/assignments (ADMIN/STAFF) — full assignment history */
export const getAssignments = asyncHandler(async (req, res) => {
  const assignments = await CaseAssignment.find({ case: req.params.id })
    .sort({ createdAt: -1 })
    .populate('staff', 'name designation photo')
    .populate('assignedBy', 'name')
    .lean();
  return ok(res, assignments, 'Assignments');
});
