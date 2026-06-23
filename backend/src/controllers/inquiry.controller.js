import Inquiry from '../models/Inquiry.model.js';
import Client from '../models/Client.model.js';
import User from '../models/User.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { logActivity } from '../services/activity.service.js';
import { notify } from '../services/notification.service.js';
import { ROLES } from '../utils/constants.js';

/**
 * POST /inquiries  (PUBLIC)
 * Lead capture from Contact form & Consultation booking.
 */
export const createInquiry = asyncHandler(async (req, res) => {
  const { name, phone, inquiry, email, subject, practiceArea, preferredDate, source } = req.body;
  if (!name || !phone || !inquiry) {
    throw ApiError.badRequest('Name, phone and message are required');
  }
  const doc = await Inquiry.create({
    name,
    phone,
    email,
    subject,
    inquiry,
    practiceArea,
    preferredDate,
    source: source || 'Contact',
  });

  await logActivity({
    action: 'created',
    entityKind: 'Inquiry',
    entityId: doc._id,
    message: `New inquiry received from ${name}`,
  });

  // Notify all admins of the new lead.
  const admins = await User.find({ role: ROLES.ADMIN, isActive: true }).select('_id').lean();
  await notify({
    recipients: admins.map((a) => a._id),
    type: 'inquiry_received',
    title: 'New website inquiry',
    message: `${name} submitted a ${doc.source.toLowerCase()} inquiry`,
    entity: { kind: 'Inquiry', id: doc._id },
    link: '/app/crm',
  });

  return created(res, { id: doc._id }, 'Thank you. Our team will contact you shortly.');
});

/** GET /inquiries (ADMIN/STAFF) */
export const listInquiries = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parseListQuery(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.source) filter.source = req.query.source;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { phone: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  const [items, total] = await Promise.all([
    Inquiry.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('assignedTo', 'name')
      .populate('convertedClient', 'name')
      .lean(),
    Inquiry.countDocuments(filter),
  ]);
  return ok(res, items, 'Inquiries', buildMeta({ page, limit, total }));
});

/** PATCH /inquiries/:id (ADMIN/STAFF) — update status / notes / assignment */
export const updateInquiry = asyncHandler(async (req, res) => {
  const allowed = ['status', 'internalNotes', 'assignedTo', 'subject', 'practiceArea'];
  const updates = { handledBy: req.user._id };
  allowed.forEach((k) => req.body[k] !== undefined && (updates[k] = req.body[k]));

  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!inquiry) throw ApiError.notFound('Inquiry not found');
  return ok(res, inquiry, 'Inquiry updated');
});

/** POST /inquiries/:id/convert (ADMIN/STAFF) — promote lead to Client */
export const convertInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) throw ApiError.notFound('Inquiry not found');
  if (inquiry.convertedClient) throw ApiError.conflict('Inquiry already converted');

  const client = await Client.create({
    name: inquiry.name,
    phone: inquiry.phone,
    email: inquiry.email,
    notes: inquiry.inquiry,
    createdBy: req.user._id,
  });

  inquiry.status = 'Converted';
  inquiry.convertedClient = client._id;
  inquiry.handledBy = req.user._id;
  await inquiry.save();

  await logActivity({
    actor: req.user._id,
    action: 'updated',
    entityKind: 'Inquiry',
    entityId: inquiry._id,
    message: `${req.user.name} converted inquiry from ${inquiry.name} into a client`,
  });

  return created(res, { client, inquiry }, 'Inquiry converted to client');
});

/** DELETE /inquiries/:id (ADMIN) */
export const deleteInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
  if (!inquiry) throw ApiError.notFound('Inquiry not found');
  return ok(res, null, 'Inquiry deleted');
});
