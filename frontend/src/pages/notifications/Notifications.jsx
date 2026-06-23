import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { notificationApi } from '../../services/index.js';
import { timeAgo } from '../../utils/format.js';

const ICONS = {
  case_assigned: '📁', hearing_reminder: '📅', task_assigned: '✅',
  document_uploaded: '📄', case_updated: '🔄', inquiry_received: '📨', general: '🔔',
};

export default function Notifications() {
  const { data, loading, refetch } = useFetch(() => notificationApi.list({ limit: 50 }), []);

  const markAll = async () => {
    await notificationApi.readAll();
    toast.success('All marked as read');
    refetch();
  };

  const remove = async (id) => {
    await notificationApi.remove(id);
    refetch();
  };

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Stay up to date"
        action={data?.length > 0 && <button onClick={markAll} className="btn-outline btn-sm">Mark all read</button>}
      />

      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : data?.length ? (
          <ul className="divide-y divide-navy-50">
            {data.map((n) => (
              <li key={n._id} className={`flex items-start gap-3 py-4 ${n.isRead ? '' : 'bg-gold-50/40'} -mx-5 px-5`}>
                <span className="text-2xl">{ICONS[n.type] || '🔔'}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-navy-900">{n.title}</p>
                  <p className="text-sm text-navy-700/80">{n.message}</p>
                  <p className="mt-1 text-xs text-navy-700/50">{timeAgo(n.createdAt)}</p>
                </div>
                <button onClick={() => remove(n._id)} className="text-navy-700/40 hover:text-red-500" aria-label="Delete">✕</button>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon="🔔" title="No notifications" subtitle="You're all caught up." />}
      </Card>
    </>
  );
}
