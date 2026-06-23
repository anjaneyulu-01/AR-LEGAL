import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { StatCard, Card, EmptyState, StatusBadge, Avatar } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { dashboardApi } from '../../services/index.js';
import { formatDate } from '../../utils/format.js';

export default function ClientDashboard() {
  const { data, loading, error } = useFetch(() => dashboardApi.client(), []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <EmptyState icon="⚠️" title="Couldn't load your portal" subtitle={error} />;

  const { stats, cases, nextHearing } = data;

  return (
    <>
      <PageHeader title="My Portal" subtitle="Track your cases and stay informed" />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Cases" value={stats.totalCases || 0} icon="📁" />
        <StatCard label="Active Cases" value={stats.activeCases || 0} icon="⚡" accent="navy" />
        <StatCard label="Closed Cases" value={stats.closedCases || 0} icon="✅" />
      </div>

      {nextHearing && (
        <Card className="mt-6 border-l-4 border-l-gold-500">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-gold-600">Next Hearing</p>
              <h3 className="mt-1 font-serif text-lg font-semibold text-navy-900">
                {nextHearing.case?.caseNumber} — {nextHearing.case?.title}
              </h3>
              <p className="text-sm text-navy-700/70">{nextHearing.court || nextHearing.case?.court}</p>
            </div>
            <div className="text-right">
              <p className="font-serif text-2xl font-bold text-navy-900">{formatDate(nextHearing.date)}</p>
              <p className="text-sm text-gold-600">{nextHearing.time}</p>
            </div>
          </div>
        </Card>
      )}

      <h3 className="mb-4 mt-8 font-serif text-lg font-semibold text-navy-900">My Cases</h3>
      {cases?.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {cases.map((c) => (
            <Card key={c._id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-navy-700/50">{c.caseNumber}</p>
                  <h4 className="mt-1 font-serif text-lg font-semibold text-navy-900">{c.title}</h4>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-navy-700/60">Court</p>
                  <p className="font-medium text-navy-900">{c.court || '—'}</p>
                </div>
                <div>
                  <p className="text-navy-700/60">Next Hearing</p>
                  <p className="font-medium text-navy-900">{formatDate(c.nextHearingDate)}</p>
                </div>
              </div>
              {c.leadLawyer && (
                <div className="mt-4 flex items-center gap-3 rounded-lg bg-navy-50/60 p-3">
                  <Avatar name={c.leadLawyer.name} src={c.leadLawyer.photo} size="sm" />
                  <div className="text-sm">
                    <p className="font-medium text-navy-900">{c.leadLawyer.name}</p>
                    <p className="text-xs text-navy-700/60">{c.leadLawyer.designation}</p>
                  </div>
                </div>
              )}
              <Link to={`/portal/cases/${c._id}`} className="btn-outline btn-sm mt-4 w-full">View Details</Link>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon="📁" title="No cases yet" subtitle="Your cases will appear here once your lawyer adds them." />
      )}
    </>
  );
}
