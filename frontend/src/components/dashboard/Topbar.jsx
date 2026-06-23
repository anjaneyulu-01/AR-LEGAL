import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import NotificationBell from './NotificationBell.jsx';
import { Avatar } from '../ui/index.jsx';

export default function Topbar({ onMenu }) {
  const { user, role, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const profilePath = role === 'client' ? '/portal/profile' : '/app/profile';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-navy-100 bg-white/90 px-4 backdrop-blur lg:px-8">
      <button onClick={onMenu} className="rounded-md p-2 text-navy-700 hover:bg-navy-50 lg:hidden" aria-label="Menu">
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeWidth="2" d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <div className="hidden lg:block">
        <h2 className="font-serif text-lg font-semibold text-navy-900">
          Welcome back, {user?.name?.split(' ')[0]}
        </h2>
        <p className="text-xs text-navy-700/70">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
        <div className="relative" ref={ref}>
          <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-navy-50">
            <Avatar name={user?.name} src={user?.photo} size="sm" />
            <span className="hidden text-sm font-medium text-navy-900 sm:block">{user?.name}</span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-luxe">
              <div className="border-b border-navy-100 px-4 py-3">
                <p className="text-sm font-medium text-navy-900">{user?.name}</p>
                <p className="truncate text-xs capitalize text-navy-700/70">{role}</p>
              </div>
              <button
                onClick={() => { setMenuOpen(false); navigate(profilePath); }}
                className="block w-full px-4 py-2.5 text-left text-sm text-navy-700 hover:bg-navy-50"
              >
                My Profile
              </button>
              <button
                onClick={handleLogout}
                className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
