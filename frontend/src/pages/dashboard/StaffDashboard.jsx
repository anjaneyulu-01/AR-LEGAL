import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { StatCard, Card, EmptyState, StatusBadge, PriorityBadge } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { dashboardApi } from '../../services/index.js';
import { formatDate } from '../../utils/format.js';

export default function StaffDashboard() {
  const { data, loading, error } = useFetch(() => dashboardApi.staff(), []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <EmptyState icon="⚠️" title="Couldn't load dashboard" subtitle={error} />;

  const { stats, todayHearings, upcomingHearings, tasks, recentCases } = data;

  return (
    <>
      <PageHeader
        title="Staff Dashboard"
        subtitle="Your assigned work at a glance"
        action={<Link to="/app/cases" className="btn-gold btn-sm">View All Cases</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Cases" value={stats.assignedCases} icon="📁" />
        <StatCard label="Active Cases" value={stats.activeCases} icon="⚡" accent="navy" />
        <StatCard label="Pending Tasks" value={stats.pendingTasks} icon="✅" />
        <StatCard label="Today's Hearings" value={stats.todayHearings} icon="📅" accent="navy" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">My Pending Tasks</h3>
          {tasks?.length ? (
            <ul className="space-y-3">
              {tasks.map((t) => (
                <li key={t._id} className="flex items-center justify-between rounded-lg border border-navy-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-navy-900">{t.title}</p>
                    <p className="text-xs text-navy-700/60">
                      {t.case?.caseNumber ? `${t.case.caseNumber} · ` : ''}Due {formatDate(t.dueDate)}
                    </p>
                  </div>
                  <PriorityBadge priority={t.priority} />
                </li>
              ))}
            </ul>
          ) : <EmptyState icon="🎉" title="No pending tasks" />}
        </Card>

        <Card>
          <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Upcoming Hearings</h3>
          {upcomingHearings?.length ? (
            <ul className="space-y-3">
              {upcomingHearings.map((h) => (
                <li key={h._id} className="rounded-lg border border-navy-50 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-navy-900">{h.case?.caseNumber}</p>
                    <span className="text-xs font-semibold text-gold-600">{formatDate(h.date)}</span>
                  </div>
                  <p className="text-xs text-navy-700/60">{h.case?.title} · {h.court || h.case?.court}</p>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon="📅" title="No upcoming hearings" />}
        </Card>
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-lg font-semibold text-navy-900">Recent Cases</h3>
          {todayHearings?.length > 0 && (
            <span className="badge bg-gold-100 text-gold-700">{todayHearings.length} hearing(s) today</span>
          )}
        </div>
        {recentCases?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs uppercase tracking-wider text-navy-700/60">
                  <th className="pb-2">Case</th><th className="pb-2">Client</th>
                  <th className="pb-2">Status</th><th className="pb-2">Next Hearing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {recentCases.map((c) => (
                  <tr key={c._id} className="hover:bg-navy-50/40">
                    <td className="py-3">
                      <Link to={`/app/cases/${c._id}`} className="font-medium text-navy-900 hover:text-gold-600">
                        {c.caseNumber}
                      </Link>
                      <p className="text-xs text-navy-700/60">{c.title}</p>
                    </td>
                    <td className="py-3 text-navy-700">{c.client?.name}</td>
                    <td className="py-3"><StatusBadge status={c.status} /></td>
                    <td className="py-3 text-navy-700">{formatDate(c.nextHearingDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="📁" title="No cases assigned yet" />}
      </Card>
    </>
  );
}
