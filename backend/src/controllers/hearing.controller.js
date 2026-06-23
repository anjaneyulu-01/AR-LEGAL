import Hearing from '../models/Hearing.model.js';
import Case from '../models/Case.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created, noContent } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { logActivity } from '../services/activity.service.js';
import { notify } from '../services/notification.service.js';
import { ROLES } from '../utils/constants.js';

/** Cases the viewer may see — mirrors case scoping for hearing access. */
const accessibleCaseIds = async (user) => {
  if (user.role === ROLES.ADMIN) return null; // null => no restriction
  if (user.role === ROLES.STAFF) {
    const cases = await Case.find({
      $or: [{ leadLawyer: user._id }, { supportingLawyers: user._id }],
    }).select('_id').lean();
    return cases.map((c) => c._id);
  }
  if (!user.clientProfile) return [];
  const cases = await Case.find({ client: user.clientProfile }).select('_id').lean();
  return cases.map((c) => c._id);
};

/** GET /hearings — supports ?from&to for calendar views, ?case= */
export const listHearings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parseListQuery(req.query, { defaultSort: 'date' });
  const filter = {};

  const ids = await accessibleCaseIds(req.user);
  if (ids !== null) filter.case = { $in: ids };
  if (req.query.case) filter.case = req.query.case;

  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(req.query.to);
  }
  if (req.query.outcome) filter.outcome = req.query.outcome;

  const [items, total] = await Promise.all([
    Hearing.find(filter)
      .sort(req.query.sort || 'date')
      .skip(skip)
      .limit(limit)
      .populate('case', 'caseNumber title court status')
      .populate('assignedStaff', 'name designation')
      .lean(),
    Hearing.countDocuments(filter),
  ]);
  return ok(res, items, 'Hearings', buildMeta({ page, limit, total }));
});

/** GET /hearings/today (ADMIN/STAFF) */
export const getTodayHearings = asyncHandler(async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const filter = { date: { $gte: start, $lte: end } };
  const ids = await accessibleCaseIds(req.user);
  if (ids !== null) filter.case = { $in: ids };

  const items = await Hearing.find(filter)
    .sort('time')
    .populate('case', 'caseNumber title court')
    .populate('assignedStaff', 'name')
    .lean();
  return ok(res, items, "Today's hearings");
});

/** POST /hearings (ADMIN/STAFF) */
export const createHearing = asyncHandler(async (req, res) => {
  const caseDoc = await Case.findById(req.body.case);
  if (!caseDoc) throw ApiError.badRequest('Valid case is required');

  const hearing = await Hearing.create({ ...req.body, createdBy: req.user._id });

  // Keep the case's next hearing date in sync if this is the soonest future one.
  if (hearing.date && (!caseDoc.nextHearingDate || hearing.date < caseDoc.nextHearingDate || caseDoc.nextHearingDate < new Date())) {
    caseDoc.nextHearingDate = hearing.date;
  }
  caseDoc.timeline.push({
    title: 'Hearing scheduled',
    description: `Hearing on ${new Date(hearing.date).toDateString()}`,
    type: 'hearing',
    visibleToClient: true,
    by: req.user._id,
  });
  await caseDoc.save();

  await logActivity({
    actor: req.user._id,
    action: 'hearing_added',
    entityKind: 'Hearing',
    entityId: hearing._id,
    message: `${req.user.name} scheduled a hearing for case ${caseDoc.caseNumber}`,
  });

  if (hearing.assignedStaff?.length) {
    await notify({
      recipients: hearing.assignedStaff,
      type: 'hearing_reminder',
      title: 'Hearing scheduled',
      message: `Hearing for ${caseDoc.caseNumber} on ${new Date(hearing.date).toDateString()}`,
      entity: { kind: 'Hearing', id: hearing._id },
      link: `/app/cases/${caseDoc._id}`,
      createdBy: req.user._id,
    });
  }

  return created(res, hearing, 'Hearing scheduled');
});

/** PATCH /hearings/:id (ADMIN/STAFF) — update notes/outcome/reschedule */
export const updateHearing = asyncHandler(async (req, res) => {
  const hearing = await Hearing.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!hearing) throw ApiError.notFound('Hearing not found');
  return ok(res, hearing, 'Hearing updated');
});

/** DELETE /hearings/:id (ADMIN/STAFF) */
export const deleteHearing = asyncHandler(async (req, res) => {
  const hearing = await Hearing.findByIdAndDelete(req.params.id);
  if (!hearing) throw ApiError.notFound('Hearing not found');
  return noContent(res);
});
