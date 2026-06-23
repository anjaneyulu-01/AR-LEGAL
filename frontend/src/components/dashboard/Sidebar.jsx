import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { FIRM } from '../../utils/constants.js';
import { Avatar } from '../ui/index.jsx';

const NAV = {
  admin: [
    { to: '/app/admin', label: 'Dashboard', icon: '📊' },
    { to: '/app/cases', label: 'Cases', icon: '📁' },
    { to: '/app/clients', label: 'Clients', icon: '👥' },
    { to: '/app/team', label: 'Team', icon: '⚖️' },
    { to: '/app/hearings', label: 'Hearings', icon: '📅' },
    { to: '/app/tasks', label: 'Tasks', icon: '✅' },
    { to: '/app/crm', label: 'CRM / Leads', icon: '📨' },
    { to: '/app/notifications', label: 'Notifications', icon: '🔔' },
  ],
  staff: [
    { to: '/app/staff', label: 'Dashboard', icon: '📊' },
    { to: '/app/cases', label: 'My Cases', icon: '📁' },
    { to: '/app/clients', label: 'Clients', icon: '👥' },
    { to: '/app/hearings', label: 'Hearings', icon: '📅' },
    { to: '/app/tasks', label: 'My Tasks', icon: '✅' },
    { to: '/app/crm', label: 'CRM / Leads', icon: '📨' },
    { to: '/app/notifications', label: 'Notifications', icon: '🔔' },
  ],
  client: [
    { to: '/portal', label: 'My Dashboard', icon: '📊', end: true },
    { to: '/portal/notifications', label: 'Notifications', icon: '🔔' },
    { to: '/portal/profile', label: 'Profile', icon: '👤' },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { role, user } = useAuth();
  const items = NAV[role] || [];

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Link to="/" className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500 font-serif text-lg font-bold text-navy-900">
            AR
          </span>
          <span>
            <span className="block font-serif text-lg font-bold">{FIRM.name}</span>
            <span className="block text-[10px] text-gold-400">{FIRM.legalName}</span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-gold-500 text-navy-900' : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} src={user?.photo} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs capitalize text-gold-400">{user?.designation || role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
