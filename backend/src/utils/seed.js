/**
 * Database seeder for AR LEGAL.
 *   npm run seed            -> wipe & seed demo data
 *   npm run seed:destroy    -> wipe only
 *
 * Creates the real firm team, demo clients, cases, hearings, tasks and inquiries
 * so every dashboard has meaningful data on first run.
 */
import mongoose from 'mongoose';
import config, { assertConfig } from '../config/env.js';
import connectDB, { disconnectDB } from '../config/db.js';
import logger from './logger.js';

import User from '../models/User.model.js';
import Client from '../models/Client.model.js';
import Case from '../models/Case.model.js';
import CaseAssignment from '../models/CaseAssignment.model.js';
import Hearing from '../models/Hearing.model.js';
import Task from '../models/Task.model.js';
import Notification from '../models/Notification.model.js';
import ActivityLog from '../models/ActivityLog.model.js';
import Inquiry from '../models/Inquiry.model.js';
import Document from '../models/Document.model.js';

const DEFAULT_PASSWORD = config.seed.adminPassword;

const slugEmail = (name) =>
  `${name.toLowerCase().replace(/[^a-z]/g, '.').replace(/\.+/g, '.').replace(/^\.|\.$/g, '')}@arlegal.in`;

/**
 * Real firm roster from the office profile. `photo` points to a file the firm
 * drops into frontend/public/team/ — the UI falls back to initials until then.
 */
const SENIOR_ASSOCIATES = [
  {
    name: 'T. Shyam Kumar',
    qualification: 'BA LLB',
    lawSchool: 'Osmania University',
    practiceSince: 2013,
    previousAssociation: 'Senior Counsel A. Venkatesh',
    specializations: ['Civil Litigation', 'Commercial Disputes'],
    photo: '/team/shyam-kumar.jpg',
  },
  {
    name: 'Vishal Porandla',
    qualification: 'BA LLB',
    lawSchool: 'M.G. Law College',
    practiceSince: 2015,
    previousAssociation: 'K. Ravinder Reddi & Senior Counsel A. Venkatesh',
    specializations: ['Property Disputes', 'Commercial Litigation'],
    photo: '/team/vishal-porandla.jpg',
  },
  {
    name: 'Ashwini Limaye',
    qualification: 'MA, LLM',
    lawSchool: 'Fergusson College, Pune · Savitribai Phule Pune University',
    practiceSince: 2016,
    previousAssociation: 'Senior Counsel Mr. Sunil Ganu',
    specializations: ['Health & Biotechnology Law', 'Corporate Advisory'],
    photo: '/team/ashwini-limaye.jpg',
  },
  {
    name: 'Vakiti Shiva Shankar',
    qualification: 'BBA LLB (Hons.)',
    lawSchool: 'ICFAI Law School',
    practiceSince: 2021,
    specializations: ['Commercial Disputes', 'Arbitration'],
    photo: '/team/vakiti-shiva-shankar.jpg',
  },
];

const JUNIOR_ASSOCIATES = [
  { name: 'A. Deepika Thrilochani', qualification: 'BBA LLB', lawSchool: 'KLE Law College, Bangalore', photo: '/team/deepika-thrilochani.jpg' },
  { name: 'Donthineni Dixit', qualification: 'BA LLB', lawSchool: 'CMR Law College, Bangalore', photo: '/team/donthineni-dixit.jpg' },
  { name: 'Sushanth Sreeram', qualification: 'BBA LLB (Hons.)', lawSchool: 'National University of Advanced Legal Studies, Kochi (NUALS)', photo: '/team/sushanth-sreeram.jpg' },
  { name: 'Vijay Janga', qualification: 'BA LLB', lawSchool: 'Ambedkar Law College', photo: '/team/vijay-janga.jpg' },
  { name: 'B. Vijay Prakash', qualification: 'BBA LLB, LLM', lawSchool: 'ICFAI Law School · MSS Law College (LLM)', photo: '/team/vijay-prakash.jpg' },
  { name: 'Ambadipudi Ramanika', qualification: 'BBA LLB (Hons.)', lawSchool: 'ICFAI Law School', photo: '/team/ambadipudi-ramanika.jpg' },
];

const wipe = async () => {
  await Promise.all([
    User.deleteMany({}),
    Client.deleteMany({}),
    Case.deleteMany({}),
    CaseAssignment.deleteMany({}),
    Hearing.deleteMany({}),
    Task.deleteMany({}),
    Notification.deleteMany({}),
    ActivityLog.deleteMany({}),
    Inquiry.deleteMany({}),
    Document.deleteMany({}),
  ]);
  logger.info('All collections cleared');
};

const seed = async () => {
  await wipe();

  const thisYear = new Date().getFullYear();

  /* ---------- Founder / Admin ---------- */
  const founder = await User.create({
    name: 'K. Raghava Ramana',
    email: config.seed.adminEmail,
    phone: '+91 80196 17495',
    password: DEFAULT_PASSWORD,
    role: 'admin',
    designation: 'Founder',
    qualification: 'BA LLB',
    lawSchool: 'Osmania University',
    practiceSince: 2013,
    previousAssociation: 'Trained under Senior Advocate A. Venkatesh',
    experienceYears: thisYear - 2013,
    bio:
      'Raghava Ramana Kova is a qualified advocate with extensive experience in both litigation and legal advisory. ' +
      'He graduated from Osmania University in 2013 and began his career in litigation, training under the esteemed ' +
      'Senior Advocate A. Venkatesh before establishing his independent practice. His work spans civil and commercial ' +
      'litigation, dispute resolution, insolvency proceedings, family law and general corporate advisory, serving ' +
      'individuals, businesses and institutions with practical, strategic counsel.',
    specializations: [
      'Civil & Commercial Litigation',
      'Dispute Resolution',
      'Insolvency Proceedings',
      'Family Law',
      'Corporate Advisory',
    ],
    photo: '/team/raghava-ramana.jpg',
    isPublic: true,
    isActive: true,
  });

  /* ---------- Senior Associates ---------- */
  const seniors = await User.create(
    SENIOR_ASSOCIATES.map((m) => ({
      ...m,
      email: slugEmail(m.name),
      phone: '+91 80196 17495',
      password: DEFAULT_PASSWORD,
      role: 'staff',
      designation: 'Senior Associate',
      experienceYears: m.practiceSince ? thisYear - m.practiceSince : undefined,
      bio: `${m.name} is a Senior Associate at K. Raghava Ramana & Associates${
        m.lawSchool ? `, a graduate of ${m.lawSchool}` : ''
      }${m.previousAssociation ? `, previously associated with ${m.previousAssociation}` : ''}.`,
      isPublic: true,
      isActive: true,
    }))
  );

  /* ---------- Junior Associates ---------- */
  const juniors = await User.create(
    JUNIOR_ASSOCIATES.map((m) => ({
      ...m,
      email: slugEmail(m.name),
      phone: '+91 80196 17495',
      password: DEFAULT_PASSWORD,
      role: 'staff',
      designation: 'Junior Associate',
      bio: `${m.name} is a Junior Associate at K. Raghava Ramana & Associates${
        m.lawSchool ? `, a graduate of ${m.lawSchool}` : ''
      }, supporting case research, drafting and hearings.`,
      isPublic: true,
      isActive: true,
    }))
  );

  const allStaff = [founder, ...seniors, ...juniors];
  logger.info(`Created ${allStaff.length} team members`);

  /* ---------- Clients (one with portal access) ---------- */
  const clientsData = [
    { name: 'Ramesh Traders Pvt Ltd', phone: '+91 98480 11111', email: 'contact@rameshtraders.in', type: 'Corporate', company: 'Ramesh Traders Pvt Ltd', city: 'Hyderabad' },
    { name: 'Sita Mahalakshmi', phone: '+91 98480 22222', email: 'sita.m@example.com', type: 'Individual', city: 'Vijayawada' },
    { name: 'Apex Constructions', phone: '+91 98480 33333', email: 'legal@apexconstructions.in', type: 'Corporate', company: 'Apex Constructions', city: 'Hyderabad' },
    { name: 'Venkata Rao', phone: '+91 98480 44444', email: 'venkata.rao@example.com', type: 'Individual', city: 'Guntur' },
  ];
  const clients = await Client.create(
    clientsData.map((c) => ({ ...c, createdBy: founder._id }))
  );

  // Portal login for the first client
  const clientUser = await User.create({
    name: clients[0].name,
    email: 'client@arlegal.in',
    phone: clients[0].phone,
    password: DEFAULT_PASSWORD,
    role: 'client',
    clientProfile: clients[0]._id,
  });
  clients[0].user = clientUser._id;
  await clients[0].save();

  /* ---------- Cases ---------- */
  const caseTypes = [
    'Land & Property Disputes',
    'Commercial Disputes',
    'Contractual Disputes',
    'Family Law Matters',
    'Arbitration',
    'Consumer Law',
  ];
  const statuses = ['New', 'Under Review', 'Filed', 'Hearing Scheduled', 'In Progress', 'Awaiting Order', 'Closed'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];
  const courts = ['City Civil Court, Hyderabad', 'High Court of Telangana', 'District Court, Guntur', 'Consumer Forum, Vijayawada'];
  const courtTypes = ['Civil Court', 'High Court', 'District Court', 'Consumer Forum'];
  const stages = ['Filing', 'Pleadings', 'Evidence', 'Arguments', 'Judgment'];
  const acts = ['CPC s.9', 'IPC s.420', 'Contract Act s.73', 'Transfer of Property Act s.54', 'Arbitration Act s.34'];

  // Seniors (incl. the founder) lead the matters; juniors provide support.
  // This makes the firm hierarchy realistic and the workload analytics show
  // senior associates carrying more active cases than juniors.
  const leadPool = [founder, ...seniors];
  const year = new Date().getFullYear();
  const cases = [];
  for (let i = 0; i < 14; i += 1) {
    const client = clients[i % clients.length];
    const lead = leadPool[i % leadPool.length];
    // 1–2 supporting juniors per case
    const supporting = juniors[i % juniors.length];
    const supporting2 = juniors[(i + 3) % juniors.length];
    const status = statuses[i % statuses.length];
    const nextHearing =
      status !== 'Closed' ? new Date(Date.now() + (i + 1) * 2 * 24 * 60 * 60 * 1000) : undefined;

    const caseDoc = await Case.create({
      caseNumber: `AR-${year}-${String(i + 1).padStart(4, '0')}`,
      title: `${client.name} vs ${['State', 'M/s Global Corp', 'XYZ Ltd', 'Local Authority'][i % 4]}`,
      client: client._id,
      court: courts[i % courts.length],
      courtType: courtTypes[i % courtTypes.length],
      judge: ['Hon. Justice A. Rao', 'Hon. Justice S. Kumar', 'Hon. Justice P. Reddy'][i % 3],
      caseType: caseTypes[i % caseTypes.length],
      stage: stages[i % stages.length],
      cnrNumber: `TSHC0${10000 + i}2024`,
      actAndSection: acts[i % acts.length],
      opposingAdvocate: ['Adv. M. Rao', 'Adv. K. Singh', 'Adv. P. Nair'][i % 3],
      filingDate: new Date(Date.now() - (i + 3) * 7 * 24 * 60 * 60 * 1000),
      nextHearingDate: nextHearing,
      status,
      priority: priorities[i % priorities.length],
      description: 'Demo case generated by the AR LEGAL seeder for testing dashboards and workflows.',
      leadLawyer: lead._id,
      supportingLawyers: i % 2 === 0 ? [supporting._id, supporting2._id] : [supporting._id],
      opposingParty: ['State', 'M/s Global Corp', 'XYZ Ltd', 'Local Authority'][i % 4],
      createdBy: founder._id,
      timeline: [
        { title: 'Case created', type: 'general', visibleToClient: true, by: founder._id },
        { title: `Status: ${status}`, type: 'status', visibleToClient: true, by: lead._id },
      ],
      notes: [{ text: 'Initial internal assessment completed.', by: lead._id }],
    });
    cases.push(caseDoc);

    const assignmentRows = [
      { case: caseDoc._id, staff: lead._id, role: 'lead', assignedBy: founder._id },
      { case: caseDoc._id, staff: supporting._id, role: 'supporting', assignedBy: founder._id },
    ];
    if (i % 2 === 0 && supporting2._id.toString() !== supporting._id.toString()) {
      assignmentRows.push({ case: caseDoc._id, staff: supporting2._id, role: 'supporting', assignedBy: founder._id });
    }
    await CaseAssignment.create(assignmentRows);
  }
  logger.info(`Created ${cases.length} cases with assignments`);

  /* ---------- Hearings ---------- */
  for (let i = 0; i < cases.length; i += 1) {
    if (cases[i].nextHearingDate) {
      await Hearing.create({
        case: cases[i]._id,
        court: cases[i].court,
        date: cases[i].nextHearingDate,
        time: ['10:30 AM', '11:00 AM', '02:15 PM'][i % 3],
        purpose: ['Arguments', 'Evidence', 'Filing of counter'][i % 3],
        assignedStaff: [cases[i].leadLawyer],
        outcome: 'Pending',
        createdBy: founder._id,
      });
    }
  }

  /* ---------- Tasks ---------- */
  const taskTitles = ['Draft petition', 'Collect evidence', 'Prepare arguments', 'File counter', 'Client follow-up', 'Review documents'];
  for (let i = 0; i < 10; i += 1) {
    const assignee = allStaff[1 + (i % (allStaff.length - 1))];
    await Task.create({
      title: taskTitles[i % taskTitles.length],
      description: 'Auto-generated demo task.',
      case: cases[i % cases.length]._id,
      assignedTo: assignee._id,
      assignedBy: founder._id,
      dueDate: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000),
      priority: priorities[i % priorities.length],
      status: ['Pending', 'In Progress', 'Completed'][i % 3],
    });
  }

  /* ---------- Inquiries (CRM leads) ---------- */
  await Inquiry.create([
    { name: 'Anil Kumar', phone: '+91 99000 11111', email: 'anil@example.com', inquiry: 'Need consultation on a property dispute.', practiceArea: 'Land & Property Disputes', source: 'Consultation', status: 'New' },
    { name: 'Priya Sharma', phone: '+91 99000 22222', email: 'priya@example.com', inquiry: 'Looking for help with an employment matter.', practiceArea: 'Employment Disputes', source: 'Contact', status: 'Contacted' },
    { name: 'GreenField LLP', phone: '+91 99000 33333', email: 'legal@greenfield.in', inquiry: 'Require corporate advisory and due diligence.', practiceArea: 'Corporate Advisory', source: 'Contact', status: 'Consultation Scheduled' },
  ]);

  /* ---------- Welcome notifications ---------- */
  await Notification.create(
    allStaff.slice(1, 5).map((s) => ({
      recipient: s._id,
      type: 'general',
      title: 'Welcome to AR LEGAL',
      message: 'Your account is ready. Explore your dashboard.',
      createdBy: founder._id,
    }))
  );

  await ActivityLog.create({
    actor: founder._id,
    action: 'created',
    entityKind: 'Auth',
    message: 'Database seeded with demo data',
  });

  logger.info('=== Seed complete ===');
  logger.info(`Admin login:  ${config.seed.adminEmail} / ${DEFAULT_PASSWORD}`);
  logger.info(`Staff login:  ${slugEmail(SENIOR_ASSOCIATES[1].name)} / ${DEFAULT_PASSWORD}`);
  logger.info(`Client login: client@arlegal.in / ${DEFAULT_PASSWORD}`);
};

const run = async () => {
  assertConfig();
  await connectDB();
  try {
    if (process.argv.includes('--destroy')) {
      await wipe();
    } else {
      await seed();
    }
  } catch (err) {
    logger.error(`Seed failed: ${err.message}`);
    logger.error(err.stack);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
    await mongoose.disconnect();
    process.exit(process.exitCode || 0);
  }
};

run();
