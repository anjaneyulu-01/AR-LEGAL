import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { notificationApi } from '../../services/index.js';
import { timeAgo } from '../../utils/format.js';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const loadCount = useCallback(async () => {
    try {
      const res = await notificationApi.unreadCount();
      setUnread(res.data.count);
    } catch {
      /* silent */
    }
  }, []);

  const loadList = useCallback(async () => {
    try {
      const res = await notificationApi.list({ limit: 8 });
      setItems(res.data);
      setUnread(res.meta?.unread ?? 0);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    loadCount();
    // Lightweight polling — architecture is ready to swap for websockets.
    const id = setInterval(loadCount, 30000);
    return () => clearInterval(id);
  }, [loadCount]);

  useEffect(() => {
    if (open) loadList();
  }, [open, loadList]);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const markAll = async () => {
    await notificationApi.readAll();
    setUnread(0);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-full p-2 text-navy-700 hover:bg-navy-50"
        aria-label="Notifications"
      >
        <span className="text-xl">🔔</span>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-luxe">
          <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
            <span className="font-semibold text-navy-900">Notifications</span>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs font-medium text-gold-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-navy-700">No notifications</p>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  className={`border-b border-navy-50 px-4 py-3 text-sm ${n.isRead ? '' : 'bg-gold-50/50'}`}
                >
                  <p className="font-medium text-navy-900">{n.title}</p>
                  <p className="mt-0.5 text-navy-700">{n.message}</p>
                  <p className="mt-1 text-xs text-navy-700/60">{timeAgo(n.createdAt)}</p>
                </div>
              ))
            )}
          </div>
          <Link
            to="notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-navy-100 px-4 py-3 text-center text-sm font-medium text-gold-600 hover:bg-navy-50"
          >
            View all
          </Link>
        </div>
      )}
    </div>
  );
}
