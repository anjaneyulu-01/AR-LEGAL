import path from 'path';
import fs from 'fs';
import Document from '../models/Document.model.js';
import Case from '../models/Case.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created, noContent } from '../utils/ApiResponse.js';
import { logActivity } from '../services/activity.service.js';
import { notify } from '../services/notification.service.js';
import { ROLES } from '../utils/constants.js';

/** Verify the viewer may access the given case (and return it). */
const assertCaseAccess = async (caseId, user) => {
  const caseDoc = await Case.findById(caseId).populate('client', 'user');
  if (!caseDoc) throw ApiError.notFound('Case not found');
  if (user.role === ROLES.ADMIN) return caseDoc;
  if (user.role === ROLES.STAFF) {
    const isAssigned =
      String(caseDoc.leadLawyer) === String(user._id) ||
      caseDoc.supportingLawyers.some((s) => String(s) === String(user._id));
    if (!isAssigned) throw ApiError.forbidden('You are not assigned to this case');
    return caseDoc;
  }
  // client
  if (!caseDoc.client || String(caseDoc.client.user) !== String(user._id)) {
    throw ApiError.forbidden('Access denied');
  }
  return caseDoc;
};

/** GET /documents?case=:id */
export const listDocuments = asyncHandler(async (req, res) => {
  if (!req.query.case) throw ApiError.badRequest('case query param is required');
  await assertCaseAccess(req.query.case, req.user);

  const filter = { case: req.query.case };
  if (req.user.role === ROLES.CLIENT) filter.visibleToClient = true;
  if (req.query.category) filter.category = req.query.category;

  const docs = await Document.find(filter)
    .sort('-createdAt')
    .populate('uploadedBy', 'name role')
    .lean();
  return ok(res, docs, 'Documents');
});

/** POST /documents (ADMIN/STAFF) — multipart: file + metadata */
export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('A file is required');
  const caseDoc = await assertCaseAccess(req.body.case, req.user);

  const doc = await Document.create({
    case: caseDoc._id,
    title: req.body.title || req.file.originalname,
    category: req.body.category || 'Other',
    description: req.body.description,
    visibleToClient: req.body.visibleToClient === 'true' || req.body.visibleToClient === true,
    originalName: req.file.originalname,
    fileName: req.file.filename,
    storageKey: req.file.filename,
    provider: 'local',
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.user._id,
  });

  caseDoc.timeline.push({
    title: 'Document uploaded',
    description: doc.title,
    type: 'document',
    visibleToClient: doc.visibleToClient,
    by: req.user._id,
  });
  await caseDoc.save();

  await logActivity({
    actor: req.user._id,
    action: 'document_uploaded',
    entityKind: 'Document',
    entityId: doc._id,
    message: `${req.user.name} uploaded "${doc.title}" to ${caseDoc.caseNumber}`,
  });

  if (doc.visibleToClient && caseDoc.client?.user) {
    await notify({
      recipients: caseDoc.client.user,
      type: 'document_uploaded',
      title: 'New document available',
      message: `A new document "${doc.title}" was added to your case ${caseDoc.caseNumber}`,
      entity: { kind: 'Document', id: doc._id },
      link: `/portal/cases/${caseDoc._id}`,
      createdBy: req.user._id,
    });
  }

  return created(res, doc, 'Document uploaded');
});

/** GET /documents/:id/download */
export const downloadDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw ApiError.notFound('Document not found');

  const caseDoc = await assertCaseAccess(doc.case, req.user);
  if (req.user.role === ROLES.CLIENT && !doc.visibleToClient) {
    throw ApiError.forbidden('Document not available');
  }
  void caseDoc;

  const filePath = path.resolve(process.env.UPLOAD_DIR || 'src/uploads', doc.fileName);
  if (!fs.existsSync(filePath)) throw ApiError.notFound('File missing from storage');
  return res.download(filePath, doc.originalName);
});

/** PATCH /documents/:id (ADMIN/STAFF) — metadata only */
export const updateDocument = asyncHandler(async (req, res) => {
  const allowed = ['title', 'category', 'description', 'visibleToClient'];
  const updates = {};
  allowed.forEach((k) => req.body[k] !== undefined && (updates[k] = req.body[k]));
  const doc = await Document.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!doc) throw ApiError.notFound('Document not found');
  return ok(res, doc, 'Document updated');
});

/** DELETE /documents/:id (ADMIN/STAFF) */
export const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw ApiError.notFound('Document not found');
  await assertCaseAccess(doc.case, req.user);

  const filePath = path.resolve(process.env.UPLOAD_DIR || 'src/uploads', doc.fileName);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  await doc.deleteOne();
  return noContent(res);
});
