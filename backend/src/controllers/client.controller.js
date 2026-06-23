import Client from '../models/Client.model.js';
import Case from '../models/Case.model.js';
import User from '../models/User.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { logActivity } from '../services/activity.service.js';

/** GET /clients (ADMIN/STAFF) */
export const listClients = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parseListQuery(req.query);
  const filter = { isActive: true };
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { phone: { $regex: req.query.search, $options: 'i' } },
      { company: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  const [items, total] = await Promise.all([
    Client.find(filter).sort(sort).skip(skip).limit(limit).populate('user', 'email isActive').lean(),
    Client.countDocuments(filter),
  ]);
  return ok(res, items, 'Clients', buildMeta({ page, limit, total }));
});

/** GET /clients/:id (ADMIN/STAFF) */
export const getClient = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id).populate('user', 'email isActive lastLogin');
  if (!client) throw ApiError.notFound('Client not found');
  const cases = await Case.find({ client: client._id })
    .select('caseNumber title status nextHearingDate caseType')
    .lean();
  return ok(res, { ...client.toObject(), cases }, 'Client');
});

/** POST /clients (ADMIN/STAFF) */
export const createClient = asyncHandler(async (req, res) => {
  const client = await Client.create({ ...req.body, createdBy: req.user._id });
  await logActivity({
    actor: req.user._id,
    action: 'created',
    entityKind: 'Client',
    entityId: client._id,
    message: `${req.user.name} added client ${client.name}`,
  });
  return created(res, client, 'Client created');
});

/** PATCH /clients/:id (ADMIN/STAFF) */
export const updateClient = asyncHandler(async (req, res) => {
  const client = await Client.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!client) throw ApiError.notFound('Client not found');
  return ok(res, client, 'Client updated');
});

/** DELETE /clients/:id (ADMIN) — soft delete */
export const deleteClient = asyncHandler(async (req, res) => {
  const openCases = await Case.countDocuments({ client: req.params.id, isClosed: false });
  if (openCases > 0) {
    throw ApiError.badRequest(`Client has ${openCases} open case(s); close them first`);
  }
  const client = await Client.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!client) throw ApiError.notFound('Client not found');
  return ok(res, client, 'Client deactivated');
});

/**
 * POST /clients/:id/portal-access (ADMIN/STAFF)
 * Creates a linked client User account for portal login.
 */
export const grantPortalAccess = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) throw ApiError.notFound('Client not found');
  if (client.user) throw ApiError.conflict('Portal access already granted');

  const email = req.body.email || client.email;
  if (!email) throw ApiError.badRequest('An email is required to create portal access');
  if (await User.findOne({ email: email.toLowerCase() })) {
    throw ApiError.conflict('A user with this email already exists');
  }

  const user = await User.create({
    name: client.name,
    email,
    phone: client.phone,
    password: req.body.password || `Client@${Math.random().toString(36).slice(2, 8)}`,
    role: 'client',
    clientProfile: client._id,
  });
  client.user = user._id;
  if (!client.email) client.email = email;
  await client.save();

  return created(
    res,
    { user: user.toSafeJSON() },
    'Portal access granted. Share the temporary password securely.'
  );
});
