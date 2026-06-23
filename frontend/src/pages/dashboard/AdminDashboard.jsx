import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { StatCard, Card, EmptyState, Avatar } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { dashboardApi } from '../../services/index.js';
import { monthLabel, timeAgo } from '../../utils/format.js';

const PIE_COLORS = ['#0F172A', '#D4AF37', '#1e293b', '#b8932a', '#64748b', '#92741f', '#cbd5e1'];

export default function AdminDashboard() {
  const { data, loading, error } = useFetch(() => dashboardApi.admin(), []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <EmptyState icon="⚠️" title="Couldn't load dashboard" subtitle={error} />;

  const { stats, casesByStatus, casesByType, monthlyGrowth, employeeWorkload, recentActivity } = data;

  const statusData = casesByStatus.map((s) => ({ name: s._id, value: s.count }));
  const typeData = casesByType.map((t) => ({ name: t._id, value: t.count }));
  const growthData = monthlyGrowth.map((g) => ({ name: monthLabel(g._id.y, g._id.m), cases: g.count }));

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="Firm-wide overview & analytics" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Cases" value={stats.totalCases} icon="📁" />
        <StatCard label="Active Cases" value={stats.activeCases} icon="⚡" accent="navy" />
        <StatCard label="Closed Cases" value={stats.closedCases} icon="✅" />
        <StatCard label="Today's Hearings" value={stats.todayHearings} icon="📅" accent="navy" />
        <StatCard label="Upcoming Hearings" value={stats.upcomingHearings} icon="🗓️" />
        <StatCard label="Total Clients" value={stats.totalClients} icon="👥" accent="navy" />
        <StatCard label="Total Employees" value={stats.totalEmployees} icon="⚖️" />
        <StatCard label="New Inquiries" value={stats.newInquiries} icon="📨" accent="navy" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Monthly Case Growth</h3>
          {growthData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="cases" stroke="#D4AF37" strokeWidth={3} dot={{ fill: '#0F172A' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="py-12 text-center text-sm text-navy-700/60">No data yet</p>}
        </Card>

        <Card>
          <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Cases by Status</h3>
          {statusData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.value}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="py-12 text-center text-sm text-navy-700/60">No data yet</p>}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Cases by Type</h3>
          {typeData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={typeData} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={10} width={130} />
                <Tooltip />
                <Bar dataKey="value" fill="#0F172A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="py-12 text-center text-sm text-navy-700/60">No data yet</p>}
        </Card>

        <Card>
          <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Employee Workload (Active Cases)</h3>
          {employeeWorkload.length ? (
            <div className="space-y-3">
              {employeeWorkload.slice(0, 8).map((e) => {
                const max = employeeWorkload[0].activeCases || 1;
                return (
                  <div key={e._id}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-navy-900">{e.name}</span>
                      <span className="text-navy-700/70">{e.activeCases}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-navy-50">
                      <div className="h-2 rounded-full bg-gold-500" style={{ width: `${(e.activeCases / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <p className="py-12 text-center text-sm text-navy-700/60">No data yet</p>}
        </Card>
      </div>

      <Card className="mt-6">
        <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Recent Activity</h3>
        {recentActivity?.length ? (
          <ul className="divide-y divide-navy-50">
            {recentActivity.map((a) => (
              <li key={a._id} className="flex items-center gap-3 py-3">
                <Avatar name={a.actor?.name || 'System'} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-navy-900">{a.message}</p>
                  <p className="text-xs text-navy-700/60">{timeAgo(a.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="py-8 text-center text-sm text-navy-700/60">No recent activity</p>}
      </Card>
    </>
  );
}
