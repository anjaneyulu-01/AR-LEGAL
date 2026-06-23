import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth, ROLE_HOME } from '../../context/AuthContext.jsx';
import { FIRM } from '../../utils/constants.js';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/practice-areas', label: 'Practice Areas' },
  { to: '/team', label: 'Team' },
  { to: '/services', label: 'Services' },
  { to: '/track-case', label: 'Track Case' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  // Only the Home page has a light hero. Every other page opens with a dark
  // navy PageHero banner, so the bar needs light text there even before
  // scrolling. Once scrolled the bar turns navy on all pages.
  const isHome = location.pathname === '/';
  const onDark = scrolled || !isHome;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all ${
        scrolled ? 'border-b border-emerald-500/25 bg-navy-900/95 shadow-luxe backdrop-blur' : 'bg-transparent'
      }`}
    >
      <nav className="container-px flex h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold-500 font-serif text-xl font-bold text-navy-900">
            AR
          </span>
          <span className="leading-tight">
            <span className={`block font-serif text-xl font-bold ${onDark ? 'text-white' : 'text-navy-900'}`}>{FIRM.name}</span>
            <span className="block text-[11px] tracking-wide text-emerald-700 dark:text-emerald-400">{FIRM.legalName}</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-gold-500 ${
                  isActive ? 'text-gold-500 dark:text-gold-400' : onDark ? 'text-white/90' : 'text-navy-700'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Link to={ROLE_HOME[role] || '/app'} className="btn-gold btn-sm">
              Dashboard
            </Link>
          ) : (
            <Link to="/login" className={`text-sm font-medium hover:text-gold-500 ${onDark ? 'text-white/90' : 'text-navy-700'}`}>
              Login
            </Link>
          )}
          <Link to="/book-consultation" className="btn-gold btn-sm">
            Book Consultation
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <button
            className={onDark ? 'text-white' : 'text-navy-900'}
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
          <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeWidth="2" d={open ? 'M6 18L18 6M6 6l12 12' : 'M4 7h16M4 12h16M4 17h16'} />
          </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-navy-900 lg:hidden">
          <div className="container-px flex flex-col gap-1 py-4">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-white/10 text-gold-400' : 'text-white/90'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="mt-2 flex gap-2">
              <Link to={isAuthenticated ? ROLE_HOME[role] || '/app' : '/login'} className="btn-outline btn-sm flex-1 !text-white !border-white/30">
                {isAuthenticated ? 'Dashboard' : 'Login'}
              </Link>
              <Link to="/book-consultation" className="btn-gold btn-sm flex-1">
                Consult
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
