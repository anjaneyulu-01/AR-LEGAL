export const FIRM = {
  name: 'AR LEGAL',
  legalName: 'K. Raghava Ramana & Associates',
  tagline: 'Delivering Strategic Legal Solutions with Integrity, Experience & Excellence',
  founder: 'K. Raghava Ramana',
  since: 2013,
  email: 'raghava.arlegal@gmail.com',
  phone: '+91 80196 17495',
  address: '4th Floor, KVR Bhagawathi Pride, Advocates Colony, Street No.5, Himayath Nagar, Hyderabad – 500029',
};

export const PRACTICE_AREAS = [
  { slug: 'land-property', title: 'Land & Property Disputes', icon: '🏛️', desc: 'Title disputes, partition suits, possession, and real-estate litigation.' },
  { slug: 'commercial', title: 'Commercial Disputes', icon: '📈', desc: 'Business conflicts, recovery suits and shareholder disputes.' },
  { slug: 'contractual', title: 'Contractual Disputes', icon: '📜', desc: 'Drafting, breach of contract and enforcement actions.' },
  { slug: 'employment', title: 'Employment Disputes', icon: '⚖️', desc: 'Workplace, wrongful termination and labour law matters.' },
  { slug: 'family', title: 'Family Law Matters', icon: '👨‍👩‍👧', desc: 'Divorce, custody, maintenance and succession.' },
  { slug: 'arbitration', title: 'Arbitration', icon: '🤝', desc: 'Domestic and institutional arbitration & ADR.' },
  { slug: 'consumer', title: 'Consumer Law', icon: '🛡️', desc: 'Consumer protection complaints and redressal.' },
  { slug: 'ipr', title: 'Intellectual Property Rights', icon: '💡', desc: 'Trademarks, copyrights and IP enforcement.' },
  { slug: 'due-diligence', title: 'Due Diligence', icon: '🔍', desc: 'Legal audits, risk assessment and transactional review.' },
  { slug: 'corporate', title: 'Corporate Advisory', icon: '🏢', desc: 'Company law, compliance and corporate structuring.' },
];

export const CASE_STATUS = [
  'New', 'Under Review', 'Filed', 'Hearing Scheduled', 'In Progress', 'Awaiting Order', 'Closed',
];

export const CASE_TYPES = PRACTICE_AREAS.map((p) => p.title);

export const COURT_TYPES = [
  'District Court', 'High Court', 'Supreme Court', 'Civil Court', 'Family Court',
  'Consumer Forum', 'Tribunal', 'Arbitration Panel', 'Other',
];

export const CASE_STAGES = [
  'Pre-Litigation', 'Filing', 'Pleadings', 'Framing of Issues', 'Evidence',
  'Arguments', 'Judgment', 'Execution', 'Appeal',
];

export const PRIORITY = ['Low', 'Medium', 'High', 'Urgent'];
export const TASK_STATUS = ['Pending', 'In Progress', 'Completed'];
export const DOCUMENT_CATEGORIES = ['Petition', 'Affidavit', 'Agreement', 'Evidence', 'Order', 'Legal Notice', 'Other'];
export const INQUIRY_STATUS = ['New', 'Contacted', 'Consultation Scheduled', 'Converted', 'Closed'];

export const STATUS_COLORS = {
  New: 'bg-slate-100 text-slate-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  Filed: 'bg-blue-100 text-blue-700',
  'Hearing Scheduled': 'bg-indigo-100 text-indigo-700',
  'In Progress': 'bg-cyan-100 text-cyan-700',
  'Awaiting Order': 'bg-purple-100 text-purple-700',
  Closed: 'bg-green-100 text-green-700',
};

export const PRIORITY_COLORS = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-blue-100 text-blue-700',
  High: 'bg-orange-100 text-orange-700',
  Urgent: 'bg-red-100 text-red-700',
};

export const STATS = [
  { label: 'Years of Practice', value: `${new Date().getFullYear() - 2013}+` },
  { label: 'Cases Handled', value: '1000+' },
  { label: 'Expert Associates', value: '11' },
  { label: 'Practice Areas', value: '10' },
];
