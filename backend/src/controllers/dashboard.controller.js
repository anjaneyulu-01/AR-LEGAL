import Case from '../models/Case.model.js';
import Client from '../models/Client.model.js';
import User from '../models/User.model.js';
import Hearing from '../models/Hearing.model.js';
import Task from '../models/Task.model.js';
import Inquiry from '../models/Inquiry.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/ApiResponse.js';
import { getRecentActivity } from '../services/activity.service.js';
import { ROLES } from '../utils/constants.js';
import config from '../config/env.js';

const dayBounds = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

/** GET /dashboard/admin (ADMIN) */
export const adminDashboard = asyncHandler(async (req, res) => {
  const { start, end } = dayBounds();

  const [
    totalCases,
    activeCases,
    closedCases,
    todayHearings,
    upcomingHearings,
    totalClients,
    totalEmployees,
    newInquiries,
    casesByStatus,
    casesByType,
    recentActivity,
  ] = await Promise.all([
    Case.countDocuments(),
    Case.countDocuments({ isClosed: false }),
    Case.countDocuments({ isClosed: true }),
    Hearing.countDocuments({ date: { $gte: start, $lte: end } }),
    Hearing.countDocuments({ date: { $gt: end } }),
    Client.countDocuments({ isActive: true }),
    User.countDocuments({ role: { $in: [ROLES.ADMIN, ROLES.STAFF] }, isActive: true }),
    Inquiry.countDocuments({ status: 'New' }),
    Case.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Case.aggregate([{ $group: { _id: '$caseType', count: { $sum: 1 } } }]),
    getRecentActivity(15),
  ]);

  // Monthly growth (cases created per month, last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5, 1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  const monthlyGrowth = await Case.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
  ]);

  // Employee workload — active cases per lead lawyer
  const employeeWorkload = await Case.aggregate([
    { $match: { isClosed: false, leadLawyer: { $ne: null } } },
    { $group: { _id: '$leadLawyer', activeCases: { $sum: 1 } } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'staff' } },
    { $unwind: '$staff' },
    { $project: { _id: 1, activeCases: 1, name: '$staff.name', designation: '$staff.designation' } },
    { $sort: { activeCases: -1 } },
  ]);

  // Add the historical-caseload baseline on top of the live counts, keeping
  // total = active + closed consistent.
  const { activeCases: baseActive, closedCases: baseClosed } = config.dashboardBaseline;
  const displayActive = activeCases + baseActive;
  const displayClosed = closedCases + baseClosed;
  const displayTotal = totalCases + baseActive + baseClosed;

  return ok(
    res,
    {
      stats: {
        totalCases: displayTotal,
        activeCases: displayActive,
        closedCases: displayClosed,
        todayHearings,
        upcomingHearings,
        totalClients,
        totalEmployees,
        newInquiries,
      },
      casesByStatus,
      casesByType,
      monthlyGrowth,
      employeeWorkload,
      recentActivity,
    },
    'Admin dashboard'
  );
});

/** GET /dashboard/staff (STAFF) */
export const staffDashboard = asyncHandler(async (req, res) => {
  const staffId = req.user._id;
  const { start, end } = dayBounds();
  const assignedFilter = { $or: [{ leadLawyer: staffId }, { supportingLawyers: staffId }] };

  const myCaseIds = (await Case.find(assignedFilter).select('_id').lean()).map((c) => c._id);

  const [assignedCases, activeCases, pendingTasks, todayHearings, recentCases] = await Promise.all([
    Case.countDocuments(assignedFilter),
    Case.countDocuments({ ...assignedFilter, isClosed: false }),
    Task.countDocuments({ assignedTo: staffId, status: { $ne: 'Completed' } }),
    Hearing.find({ case: { $in: myCaseIds }, date: { $gte: start, $lte: end } })
      .populate('case', 'caseNumber title court')
      .lean(),
    Case.find(assignedFilter)
      .sort('-updatedAt')
      .limit(5)
      .populate('client', 'name')
      .select('caseNumber title status priority nextHearingDate client')
      .lean(),
  ]);

  const upcomingHearings = await Hearing.find({
    case: { $in: myCaseIds },
    date: { $gt: end },
  })
    .sort('date')
    .limit(5)
    .populate('case', 'caseNumber title court')
    .lean();

  const tasks = await Task.find({ assignedTo: staffId, status: { $ne: 'Completed' } })
    .sort('dueDate')
    .limit(8)
    .populate('case', 'caseNumber')
    .lean();

  return ok(
    res,
    {
      stats: { assignedCases, activeCases, pendingTasks, todayHearings: todayHearings.length },
      todayHearings,
      upcomingHearings,
      tasks,
      recentCases,
    },
    'Staff dashboard'
  );
});

/** GET /dashboard/client (CLIENT) */
export const clientDashboard = asyncHandler(async (req, res) => {
  const clientId = req.user.clientProfile;
  if (!clientId) {
    return ok(res, { stats: {}, cases: [], nextHearing: null }, 'No client profile linked');
  }

  const cases = await Case.find({ client: clientId })
    .populate('leadLawyer', 'name designation phone email photo')
    .select('caseNumber title status priority nextHearingDate court leadLawyer updatedAt')
    .sort('-updatedAt')
    .lean();

  const caseIds = cases.map((c) => c._id);
  const nextHearing = await Hearing.findOne({
    case: { $in: caseIds },
    date: { $gte: new Date() },
  })
    .sort('date')
    .populate('case', 'caseNumber title court')
    .lean();

  return ok(
    res,
    {
      stats: {
        totalCases: cases.length,
        activeCases: cases.filter((c) => c.status !== 'Closed').length,
        closedCases: cases.filter((c) => c.status === 'Closed').length,
      },
      cases,
      nextHearing,
    },
    'Client dashboard'
  );
});
