import mongoose from 'mongoose';
import Case from '../models/Case.model.js';
import Client from '../models/Client.model.js';
import CaseAssignment from '../models/CaseAssignment.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created, noContent } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { logActivity } from '../services/activity.service.js';
import { notify } from '../services/notification.service.js';
import { ROLES } from '../utils/constants.js';

/* ---------- Helpers ---------- */

/** Restrict the base query to what the requesting role may see. */
const scopeForRole = async (user) => {
  if (user.role === ROLES.ADMIN) return {};
  if (user.role === ROLES.STAFF) {
    return { $or: [{ leadLawyer: user._id }, { supportingLawyers: user._id }] };
  }
  // client: only cases owned by their linked client profile
  if (!user.clientProfile) return { _id: null }; // matches nothing
  return { client: user.clientProfile };
};

/** Strip internal-only fields when the viewer is a client. */
const sanitizeForClient = (caseDoc) => {
  const obj = caseDoc.toObject ? caseDoc.toObject() : caseDoc;
  delete obj.notes;
  if (Array.isArray(obj.timeline)) {
    obj.timeline = obj.timeline.filter((t) => t.visibleToClient);
  }
  return obj;
};

const generateCaseNumber = async () => {
  const year = new Date().getFullYear();
  const count = await Case.countDocuments({
    createdAt: { $gte: new Date(`${year}-01-01`) },
  });
  const seq = String(count + 1).padStart(4, '0');
  return `AR-${year}-${seq}`;
};

/* ---------- Controllers ---------- */

/** GET /cases */
export const listCases = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parseListQuery(req.query);
  const filter = await scopeForRole(req.user);

  if (req.query.status) filter.status = req.query.status;
  if (req.query.caseType) filter.caseType = req.query.caseType;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.client) filter.client = req.query.client;
  if (req.query.search) {
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { title: { $regex: req.query.search, $options: 'i' } },
          { caseNumber: { $regex: req.query.search, $options: 'i' } },
          { court: { $regex: req.query.search, $options: 'i' } },
        ],
      },
    ];
  }

  const [items, total] = await Promise.all([
    Case.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('client', 'name phone company')
      .populate('leadLawyer', 'name designation photo')
      .lean(),
    Case.countDocuments(filter),
  ]);

  const data =
    req.user.role === ROLES.CLIENT
      ? items.map((c) => {
          delete c.notes;
          if (Array.isArray(c.timeline)) c.timeline = c.timeline.filter((t) => t.visibleToClient);
          return c;
        })
      : items;

  return ok(res, data, 'Cases', buildMeta({ page, limit, total }));
});

/** GET /cases/:id */
export const getCase = asyncHandler(async (req, res) => {
  const filter = await scopeForRole(req.user);
  const caseDoc = await Case.findOne({ _id: req.params.id, ...filter })
    .populate('client', 'name phone email company address')
    .populate('leadLawyer', 'name designation photo email phone')
    .populate('supportingLawyers', 'name designation photo')
    .populate('notes.by', 'name role')
    .populate('timeline.by', 'name role')
    .populate({ path: 'hearings', options: { sort: { date: -1 } } })
    .populate({ path: 'documents', options: { sort: { createdAt: -1 } } })
    .populate({ path: 'tasks', options: { sort: { dueDate: 1 } } });

  if (!caseDoc) throw ApiError.notFound('Case not found or access denied');

  const data = req.user.role === ROLES.CLIENT ? sanitizeForClient(caseDoc) : caseDoc;
  return ok(res, data, 'Case detail');
});

/** POST /cases (ADMIN/STAFF) */
export const createCase = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.body.client);
  if (!client) throw ApiError.badRequest('Valid client is required');

  const caseNumber = req.body.caseNumber || (await generateCaseNumber());

  const caseDoc = await Case.create({
    ...req.body,
    caseNumber,
    createdBy: req.user._id,
    timeline: [
      {
        title: 'Case created',
        description: `Case ${caseNumber} opened`,
        type: 'general',
        visibleToClient: true,
        by: req.user._id,
      },
    ],
  });

  await logActivity({
    actor: req.user._id,
    action: 'created',
    entityKind: 'Case',
    entityId: caseDoc._id,
    message: `${req.user.name} created case ${caseNumber} - ${caseDoc.title}`,
  });

  return created(res, caseDoc, 'Case created');
});

/** PATCH /cases/:id (ADMIN/STAFF) */
export const updateCase = asyncHandler(async (req, res) => {
  const filter = await scopeForRole(req.user);
  const existing = await Case.findOne({ _id: req.params.id, ...filter });
  if (!existing) throw ApiError.notFound('Case not found or access denied');

  const statusChanged = req.body.status && req.body.status !== existing.status;

  // Protect immutable / relationship fields from arbitrary overwrite here.
  const updates = { ...req.body };
  ['leadLawyer', 'supportingLawyers', 'notes', 'timeline', 'caseNumber'].forEach(
    (f) => delete updates[f]
  );

  Object.assign(existing, updates);

  if (statusChanged) {
    existing.timeline.push({
      title: `Status changed to ${req.body.status}`,
      type: 'status',
      visibleToClient: true,
      by: req.user._id,
    });
  }
  await existing.save();

  await logActivity({
    actor: req.user._id,
    action: statusChanged ? 'status_changed' : 'updated',
    entityKind: 'Case',
    entityId: existing._id,
    message: `${req.user.name} updated case ${existing.caseNumber}`,
  });

  if (statusChanged && existing.client) {
    const client = await Client.findById(existing.client).select('user');
    if (client?.user) {
      await notify({
        recipients: client.user,
        type: 'case_updated',
        title: 'Case status updated',
        message: `Your case ${existing.caseNumber} is now "${existing.status}"`,
        entity: { kind: 'Case', id: existing._id },
        link: `/portal/cases/${existing._id}`,
        createdBy: req.user._id,
      });
    }
  }

  return ok(res, existing, 'Case updated');
});

/** DELETE /cases/:id (ADMIN) */
export const deleteCase = asyncHandler(async (req, res) => {
  const caseDoc = await Case.findByIdAndDelete(req.params.id);
  if (!caseDoc) throw ApiError.notFound('Case not found');
  await CaseAssignment.deleteMany({ case: caseDoc._id });
  await logActivity({
    actor: req.user._id,
    action: 'deleted',
    entityKind: 'Case',
    entityId: caseDoc._id,
    message: `${req.user.name} deleted case ${caseDoc.caseNumber}`,
  });
  return noContent(res);
});

/** POST /cases/:id/notes (ADMIN/STAFF) — internal note */
export const addNote = asyncHandler(async (req, res) => {
  if (!req.body.text) throw ApiError.badRequest('Note text is required');
  const caseDoc = await Case.findByIdAndUpdate(
    req.params.id,
    { $push: { notes: { text: req.body.text, by: req.user._id } } },
    { new: true }
  ).populate('notes.by', 'name role');
  if (!caseDoc) throw ApiError.notFound('Case not found');
  return ok(res, caseDoc.notes, 'Note added');
});

/** POST /cases/:id/timeline (ADMIN/STAFF) — add timeline event */
export const addTimelineEntry = asyncHandler(async (req, res) => {
  const { title, description, type, visibleToClient } = req.body;
  if (!title) throw ApiError.badRequest('Timeline title is required');
  const caseDoc = await Case.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        timeline: {
          title,
          description,
          type: type || 'general',
          visibleToClient: visibleToClient !== false,
          by: req.user._id,
        },
      },
    },
    { new: true }
  ).populate('timeline.by', 'name role');
  if (!caseDoc) throw ApiError.notFound('Case not found');
  return ok(res, caseDoc.timeline, 'Timeline updated');
});

/* ---------- Public tracking (no login) ---------- */

/**
 * POST /cases/track  (PUBLIC)
 * Body: { caseNumber, phone }. Returns limited public status info.
 */
export const trackCase = asyncHandler(async (req, res) => {
  const { caseNumber, phone } = req.body;
  if (!caseNumber || !phone) throw ApiError.badRequest('Case number and mobile number are required');

  const caseDoc = await Case.findOne({ caseNumber: caseNumber.toUpperCase().trim() })
    .populate('client', 'name phone')
    .populate('leadLawyer', 'name designation')
    .lean();

  if (!caseDoc || !caseDoc.client || caseDoc.client.phone !== phone.trim()) {
    throw ApiError.notFound('No matching case found for the provided details');
  }

  return ok(
    res,
    {
      caseNumber: caseDoc.caseNumber,
      title: caseDoc.title,
      status: caseDoc.status,
      court: caseDoc.court,
      nextHearingDate: caseDoc.nextHearingDate,
      assignedLawyer: caseDoc.leadLawyer
        ? { name: caseDoc.leadLawyer.name, designation: caseDoc.leadLawyer.designation }
        : null,
      lastUpdated: caseDoc.updatedAt,
    },
    'Case status'
  );
});
