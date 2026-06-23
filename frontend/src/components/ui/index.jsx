import { useState } from 'react';
import { STATUS_COLORS, PRIORITY_COLORS } from '../../utils/constants.js';

/* Reusable presentational primitives shared across the app. */

export function Badge({ children, className = '' }) {
  return <span className={`badge ${className}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  return <Badge className={STATUS_COLORS[status] || 'bg-slate-100 text-slate-700'}>{status}</Badge>;
}

export function PriorityBadge({ priority }) {
  return <Badge className={PRIORITY_COLORS[priority] || 'bg-slate-100 text-slate-700'}>{priority}</Badge>;
}

export function Card({ children, className = '' }) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}

export function StatCard({ label, value, icon, accent = 'gold' }) {
  const accents = {
    gold: 'from-gold-500/10 to-gold-500/0 text-gold-600',
    navy: 'from-navy-900/10 to-navy-900/0 text-navy-900',
  };
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br blur-2xl ${accents[accent]}`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-navy-700">{label}</p>
          {icon && <span className="text-2xl">{icon}</span>}
        </div>
        <p className="mt-2 text-3xl font-bold text-navy-900">{value}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', subtitle, icon = '📂', action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-navy-100 bg-navy-50/30 px-6 py-14 text-center">
      <span className="text-4xl">{icon}</span>
      <h3 className="mt-3 text-lg font-semibold text-navy-900">{title}</h3>
      {subtitle && <p className="mt-1 max-w-sm text-sm text-navy-700">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Avatar({ name = '', src, size = 'md' }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-base' };
  const init = name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)} // gracefully fall back to initials if the file is missing
        className={`rounded-full object-cover ${sizes[size]}`}
      />
    );
  }
  return (
    <span className={`inline-flex items-center justify-center rounded-full bg-navy-900 font-semibold text-gold-500 ${sizes[size]}`}>
      {init || '?'}
    </span>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`card relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto p-6 animate-fade-up`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-navy-900">{title}</h3>
          <button onClick={onClose} className="text-navy-700 hover:text-navy-900" aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
