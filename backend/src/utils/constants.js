/* ===== Domain enumerations shared across models, validation & controllers ===== */

export const ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff',
  CLIENT: 'client',
};

export const STAFF_DESIGNATIONS = [
  'Founder',
  'Senior Associate',
  'Junior Associate',
  'Clerk',
];

export const CASE_STATUS = [
  'New',
  'Under Review',
  'Filed',
  'Hearing Scheduled',
  'In Progress',
  'Awaiting Order',
  'Closed',
];

export const CASE_TYPES = [
  'Land & Property Disputes',
  'Commercial Disputes',
  'Contractual Disputes',
  'Employment Disputes',
  'Family Law Matters',
  'Arbitration',
  'Consumer Law',
  'Intellectual Property Rights',
  'Due Diligence',
  'Corporate Advisory',
];

export const COURT_TYPES = [
  'District Court',
  'High Court',
  'Supreme Court',
  'Civil Court',
  'Family Court',
  'Consumer Forum',
  'Tribunal',
  'Arbitration Panel',
  'Other',
];

export const CASE_STAGES = [
  'Pre-Litigation',
  'Filing',
  'Pleadings',
  'Framing of Issues',
  'Evidence',
  'Arguments',
  'Judgment',
  'Execution',
  'Appeal',
];

export const PRIORITY = ['Low', 'Medium', 'High', 'Urgent'];

export const ASSIGNMENT_ROLE = ['lead', 'supporting'];

export const TASK_STATUS = ['Pending', 'In Progress', 'Completed'];

export const HEARING_OUTCOME = [
  'Pending',
  'Adjourned',
  'Heard',
  'Order Passed',
  'Disposed',
];

export const DOCUMENT_CATEGORIES = [
  'Petition',
  'Affidavit',
  'Agreement',
  'Evidence',
  'Order',
  'Legal Notice',
  'Other',
];

export const NOTIFICATION_TYPES = [
  'case_assigned',
  'hearing_reminder',
  'task_assigned',
  'document_uploaded',
  'case_updated',
  'inquiry_received',
  'general',
];

export const INQUIRY_STATUS = [
  'New',
  'Contacted',
  'Consultation Scheduled',
  'Converted',
  'Closed',
];

export const ACTIVITY_ACTIONS = [
  'created',
  'updated',
  'deleted',
  'assigned',
  'reassigned',
  'status_changed',
  'document_uploaded',
  'hearing_added',
  'task_added',
  'note_added',
  'login',
];
