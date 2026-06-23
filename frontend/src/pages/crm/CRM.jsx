import { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, Modal } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { inquiryApi } from '../../services/index.js';
import { INQUIRY_STATUS } from '../../utils/constants.js';
import { formatDate } from '../../utils/format.js';

const STATUS_STYLE = {
  New: 'bg-slate-100 text-slate-700',
  Contacted: 'bg-blue-100 text-blue-700',
  'Consultation Scheduled': 'bg-indigo-100 text-indigo-700',
  Converted: 'bg-green-100 text-green-700',
  Closed: 'bg-navy-50 text-navy-700',
};

export default function CRM() {
  const [statusFilter, setStatusFilter] = useState('');
  const [active, setActive] = useState(null);
  const { data, loading, refetch } = useFetch(() => inquiryApi.list({ status: statusFilter, limit: 100 }), [statusFilter]);

  const updateStatus = async (inq, status) => {
    try {
      await inquiryApi.update(inq._id, { status });
      toast.success('Status updated');
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const convert = async (inq) => {
    if (!window.confirm(`Convert ${inq.name} into a client?`)) return;
    try {
      await inquiryApi.convert(inq._id);
      toast.success('Lead converted to client');
      setActive(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="CRM / Leads" subtitle="Manage inquiries from the website" />

      <div className="mb-5 flex flex-wrap gap-2">
        {['', ...INQUIRY_STATUS].map((s) => (
          <button key={s || 'all'} onClick={() => setStatusFilter(s)} className={`btn-sm ${statusFilter === s ? 'btn-navy' : 'btn-outline'}`}>{s || 'All'}</button>
        ))}
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs uppercase tracking-wider text-navy-700/60">
                  <th className="pb-3">Lead</th><th className="pb-3">Practice Area</th><th className="pb-3">Source</th>
                  <th className="pb-3">Status</th><th className="pb-3">Received</th><th className="pb-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {data.map((inq) => (
                  <tr key={inq._id} className="hover:bg-navy-50/40">
                    <td className="py-3">
                      <button onClick={() => setActive(inq)} className="font-medium text-navy-900 hover:text-gold-600">{inq.name}</button>
                      <p className="text-xs text-navy-700/60">{inq.phone}</p>
                    </td>
                    <td className="py-3 text-navy-700">{inq.practiceArea || '—'}</td>
                    <td className="py-3"><span className="badge bg-navy-50 text-navy-700">{inq.source}</span></td>
                    <td className="py-3">
                      <select value={inq.status} onChange={(e) => updateStatus(inq, e.target.value)} className={`badge cursor-pointer border-0 ${STATUS_STYLE[inq.status]}`}>
                        {INQUIRY_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="py-3 text-navy-700">{formatDate(inq.createdAt)}</td>
                    <td className="py-3 text-right">
                      {inq.status !== 'Converted' && (
                        <button onClick={() => convert(inq)} className="text-xs font-medium text-gold-600 hover:underline">Convert</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="📨" title="No inquiries" subtitle="Website leads will appear here." />}
      </Card>

      <Modal open={!!active} onClose={() => setActive(null)} title="Inquiry Details">
        {active && (
          <div className="space-y-3 text-sm">
            <Row label="Name" value={active.name} />
            <Row label="Phone" value={active.phone} />
            <Row label="Email" value={active.email} />
            <Row label="Practice Area" value={active.practiceArea} />
            <Row label="Preferred Date" value={active.preferredDate ? formatDate(active.preferredDate) : '—'} />
            <div>
              <p className="text-xs uppercase tracking-wider text-navy-700/50">Message</p>
              <p className="mt-1 rounded-lg bg-navy-50/60 p-3 text-navy-900">{active.inquiry}</p>
            </div>
            {active.status !== 'Converted' && (
              <button onClick={() => convert(active)} className="btn-gold w-full">Convert to Client</button>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-navy-50 pb-2">
      <span className="text-navy-700/60">{label}</span>
      <span className="font-medium text-navy-900">{value || '—'}</span>
    </div>
  );
}
