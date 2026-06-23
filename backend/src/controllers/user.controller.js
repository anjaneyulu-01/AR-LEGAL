import User from '../models/User.model.js';
import CaseAssignment from '../models/CaseAssignment.model.js';
import Case from '../models/Case.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { logActivity } from '../services/activity.service.js';
import { ROLES } from '../utils/constants.js';

/**
 * GET /users/team  (PUBLIC)
 * Returns staff flagged isPublic for the website Team page.
 */
export const getPublicTeam = asyncHandler(async (req, res) => {
  const team = await User.find({ isPublic: true, isActive: true })
    .select('name designation qualification lawSchool practiceSince previousAssociation experienceYears bio photo specializations')
    .lean();

  // Order: Founder → Senior Associates → Junior Associates → Clerks,
  // then by seniority (earlier practice year first), then name.
  const rank = { Founder: 0, 'Senior Associate': 1, 'Junior Associate': 2, Clerk: 3 };
  team.sort((a, b) => {
    const ra = rank[a.designation] ?? 9;
    const rb = rank[b.designation] ?? 9;
    if (ra !== rb) return ra - rb;
    if (a.practiceSince && b.practiceSince && a.practiceSince !== b.practiceSince) {
      return a.practiceSince - b.practiceSince;
    }
    return a.name.localeCompare(b.name);
  });

  return ok(res, team, 'Public team');
});

/** GET /users  (ADMIN) — list users, filter by role/search */
export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parseListQuery(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };

  const [items, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  return ok(res, items, 'Users', buildMeta({ page, limit, total }));
});

/** GET /users/staff  (ADMIN/STAFF) — lightweight list for assignment dropdowns */
export const listStaff = asyncHandler(async (req, res) => {
  const staff = await User.find({
    role: { $in: [ROLES.ADMIN, ROLES.STAFF] },
    isActive: true,
  })
    .select('name designation role photo')
    .sort({ name: 1 })
    .lean();
  return ok(res, staff, 'Staff');
});

/** GET /users/:id (ADMIN) */
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  return ok(res, user.toSafeJSON(), 'User');
});

/** POST /users (ADMIN) — create staff or admin or client user */
export const createUser = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (await User.findOne({ email: email?.toLowerCase() })) {
    throw ApiError.conflict('Email already in use');
  }
  const user = await User.create(req.body);
  await logActivity({
    actor: req.user._id,
    action: 'created',
    entityKind: 'User',
    entityId: user._id,
    message: `${req.user.name} created user ${user.name} (${user.role})`,
  });
  return created(res, user.toSafeJSON(), 'User created');
});

/** PATCH /users/:id (ADMIN) */
export const updateUser = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates.password; // password changes go through dedicated flow
  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw ApiError.notFound('User not found');
  await logActivity({
    actor: req.user._id,
    action: 'updated',
    entityKind: 'User',
    entityId: user._id,
    message: `${req.user.name} updated user ${user.name}`,
  });
  return ok(res, user.toSafeJSON(), 'User updated');
});

/** DELETE /users/:id (ADMIN) — permanently delete the user */
export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) {
    throw ApiError.badRequest('You cannot delete your own account');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  // Release this member's cases instead of blocking the delete: cases they led
  // become unassigned (leadLawyer = null), and they are removed from any
  // supporting roles. The authoritative CaseAssignment rows are closed too.
  const [leadCount, supportResult] = await Promise.all([
    Case.countDocuments({ leadLawyer: user._id }),
    Case.updateMany(
      { supportingLawyers: user._id },
      { $pull: { supportingLawyers: user._id } }
    ),
  ]);
  await Case.updateMany({ leadLawyer: user._id }, { $set: { leadLawyer: null } });
  await CaseAssignment.updateMany(
    { staff: user._id, isActive: true },
    { $set: { isActive: false, unassignedAt: new Date() } }
  );

  const releasedCases = leadCount + (supportResult.modifiedCount || 0);

  await user.deleteOne();
  await logActivity({
    actor: req.user._id,
    action: 'deleted',
    entityKind: 'User',
    entityId: user._id,
    message:
      `${req.user.name} deleted user ${user.name}` +
      (releasedCases ? ` — ${leadCount} case(s) moved to unassigned` : ''),
  });
  return ok(res, { id: user._id, releasedCases, unassignedLeadCases: leadCount }, 'User deleted');
});

/**
 * GET /users/:id/workload (ADMIN/STAFF)
 * Performance metrics for a staff member.
 */
export const getWorkload = asyncHandler(async (req, res) => {
  const staffId = req.params.id;
  const [active, total, closed, assignmentCount] = await Promise.all([
    Case.countDocuments({
      $or: [{ leadLawyer: staffId }, { supportingLawyers: staffId }],
      isClosed: false,
    }),
    Case.countDocuments({ $or: [{ leadLawyer: staffId }, { supportingLawyers: staffId }] }),
    Case.countDocuments({
      $or: [{ leadLawyer: staffId }, { supportingLawyers: staffId }],
      isClosed: true,
    }),
    CaseAssignment.countDocuments({ staff: staffId, isActive: true }),
  ]);
  return ok(
    res,
    { activeCases: active, totalCases: total, closedCases: closed, activeAssignments: assignmentCount },
    'Workload'
  );
});
