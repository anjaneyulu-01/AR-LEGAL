import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, StatusBadge, PriorityBadge, Modal } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { caseApi } from '../../services/index.js';
import { CASE_STATUS, CASE_TYPES } from '../../utils/constants.js';
import { formatDate } from '../../utils/format.js';
import CaseForm from './CaseForm.jsx';

export default function CasesList() {
  const { role } = useAuth();
  const [filters, setFilters] = useState({ search: '', status: '', caseType: '', page: 1 });
  const [showForm, setShowForm] = useState(false);

  const { data, meta, loading, refetch } = useFetch(
    () => caseApi.list(filters),
    [filters.search, filters.status, filters.caseType, filters.page]
  );

  const canManage = role === 'admin' || role === 'staff';

  return (
    <>
      <PageHeader
        title={role === 'staff' ? 'My Cases' : 'Cases'}
        subtitle="Manage and track all legal matters"
        action={canManage && <button onClick={() => setShowForm(true)} className="btn-gold btn-sm">+ New Case</button>}
      />

      <Card className="mb-5">
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            className="input sm:col-span-2"
            placeholder="Search by title, number, court..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
          />
          <select className="input" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}>
            <option value="">All Statuses</option>
            {CASE_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input" value={filters.caseType} onChange={(e) => setFilters((f) => ({ ...f, caseType: e.target.value, page: 1 }))}>
            <option value="">All Types</option>
            {CASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </Card>

      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs uppercase tracking-wider text-navy-700/60">
                  <th className="pb-3">Case</th><th className="pb-3">Client</th><th className="pb-3">Type</th>
                  <th className="pb-3">Status</th><th className="pb-3">Priority</th><th className="pb-3">Next Hearing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {data.map((c) => (
                  <tr key={c._id} className="hover:bg-navy-50/40">
                    <td className="py-3">
                      <Link to={`/app/cases/${c._id}`} className="font-medium text-navy-900 hover:text-gold-600">{c.caseNumber}</Link>
                      <p className="max-w-xs truncate text-xs text-navy-700/60">{c.title}</p>
                    </td>
                    <td className="py-3 text-navy-700">{c.client?.name || '—'}</td>
                    <td className="py-3 text-xs text-navy-700/80">{c.caseType}</td>
                    <td className="py-3"><StatusBadge status={c.status} /></td>
                    <td className="py-3"><PriorityBadge priority={c.priority} /></td>
                    <td className="py-3 text-navy-700">{formatDate(c.nextHearingDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="📁" title="No cases found" subtitle="Try adjusting filters or create a new case." />
        )}

        {meta && meta.totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between text-sm">
            <span className="text-navy-700/70">Page {meta.page} of {meta.totalPages} · {meta.total} cases</span>
            <div className="flex gap-2">
              <button disabled={!meta.hasPrevPage} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} className="btn-outline btn-sm">Prev</button>
              <button disabled={!meta.hasNextPage} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))} className="btn-outline btn-sm">Next</button>
            </div>
          </div>
        )}
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Create New Case" maxWidth="max-w-2xl">
        <CaseForm
          onSuccess={() => { setShowForm(false); refetch(); }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </>
  );
}
