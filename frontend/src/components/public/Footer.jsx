import { Link } from 'react-router-dom';
import { FIRM, PRACTICE_AREAS } from '../../utils/constants.js';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-white/80">
      <div className="container-px grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold-500 font-serif text-xl font-bold text-navy-900">
              AR
            </span>
            <span>
              <span className="block font-serif text-lg font-bold text-white">{FIRM.name}</span>
              <span className="block text-[11px] text-gold-400">{FIRM.legalName}</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/60">{FIRM.tagline}</p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {[
              ['About Us', '/about'],
              ['Our Team', '/team'],
              ['Services', '/services'],
              ['Track Your Case', '/track-case'],
              ['Book Consultation', '/book-consultation'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="transition-colors hover:text-gold-400">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">Practice Areas</h4>
          <ul className="space-y-2 text-sm">
            {PRACTICE_AREAS.slice(0, 6).map((p) => (
              <li key={p.slug}>
                <Link to="/practice-areas" className="transition-colors hover:text-gold-400">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">Contact</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li>📍 {FIRM.address}</li>
            <li>✉️ {FIRM.email}</li>
            <li>📞 {FIRM.phone}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-px flex flex-col items-center justify-between gap-2 py-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {FIRM.legalName}. All rights reserved.</p>
          <p>Practising since {FIRM.since} · Built with integrity & excellence</p>
        </div>
      </div>
    </footer>
  );
}
