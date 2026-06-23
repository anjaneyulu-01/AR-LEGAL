import { Link } from 'react-router-dom';
import { FIRM } from '../../utils/constants.js';

/** Split-screen branded shell wrapping all auth forms. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-navy-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #D4AF37 0, transparent 35%), radial-gradient(circle at 80% 80%, #D4AF37 0, transparent 35%)' }} />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gold-500 font-serif text-xl font-bold text-navy-900">AR</span>
          <span>
            <span className="block font-serif text-2xl font-bold text-white">{FIRM.name}</span>
            <span className="block text-xs text-gold-400">{FIRM.legalName}</span>
          </span>
        </Link>
        <div className="relative">
          <h2 className="font-serif text-4xl font-bold leading-tight text-white">
            Strategic Legal Solutions,<br />Digitally Delivered.
          </h2>
          <p className="mt-4 max-w-md text-white/70">{FIRM.tagline}</p>
        </div>
        <p className="relative text-xs text-white/40">© {new Date().getFullYear()} {FIRM.legalName}</p>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500 font-serif text-lg font-bold text-navy-900">AR</span>
            <span className="font-serif text-xl font-bold text-navy-900">{FIRM.name}</span>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-navy-900">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-navy-700/80">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-navy-700/80">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
