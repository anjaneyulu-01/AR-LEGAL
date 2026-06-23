import Task from '../models/Task.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created, noContent } from '../utils/ApiResponse.js';
import { parseListQuery, buildMeta } from '../utils/query.js';
import { logActivity } from '../services/activity.service.js';
import { notify } from '../services/notification.service.js';
import { ROLES } from '../utils/constants.js';

/** GET /tasks — staff see their own; admin sees all (filterable by ?assignedTo) */
export const listTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parseListQuery(req.query, { defaultSort: 'dueDate' });
  const filter = {};

  if (req.user.role === ROLES.STAFF) filter.assignedTo = req.user._id;
  else if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

  if (req.query.status) filter.status = req.query.status;
  if (req.query.case) filter.case = req.query.case;
  if (req.query.priority) filter.priority = req.query.priority;

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('assignedTo', 'name designation photo')
      .populate('assignedBy', 'name')
      .populate('case', 'caseNumber title')
      .lean(),
    Task.countDocuments(filter),
  ]);
  return ok(res, items, 'Tasks', buildMeta({ page, limit, total }));
});

/** POST /tasks (ADMIN/STAFF) */
export const createTask = asyncHandler(async (req, res) => {
  if (!req.body.assignedTo) throw ApiError.badRequest('assignedTo is required');
  const task = await Task.create({ ...req.body, assignedBy: req.user._id });

  await logActivity({
    actor: req.user._id,
    action: 'task_added',
    entityKind: 'Task',
    entityId: task._id,
    message: `${req.user.name} created task "${task.title}"`,
  });

  await notify({
    recipients: task.assignedTo,
    type: 'task_assigned',
    title: 'New task assigned',
    message: `${req.user.name} assigned you: ${task.title}`,
    entity: { kind: 'Task', id: task._id },
    link: '/app/tasks',
    createdBy: req.user._id,
  });

  return created(res, task, 'Task created');
});

/** PATCH /tasks/:id — staff may update only their own tasks */
export const updateTask = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role === ROLES.STAFF) filter.assignedTo = req.user._id;

  const task = await Task.findOne(filter);
  if (!task) throw ApiError.notFound('Task not found or access denied');

  Object.assign(task, req.body);
  await task.save();
  return ok(res, task, 'Task updated');
});

/** DELETE /tasks/:id (ADMIN) */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw ApiError.notFound('Task not found');
  return noContent(res);
});
