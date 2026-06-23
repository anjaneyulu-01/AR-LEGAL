import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, Modal } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { hearingApi, caseApi } from '../../services/index.js';
import { formatDate } from '../../utils/format.js';

export default function Hearings() {
  const { role } = useAuth();
  const canManage = role === 'admin' || role === 'staff';
  const [range, setRange] = useState('upcoming');
  const [showForm, setShowForm] = useState(false);

  const params = (() => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (range === 'today') {
      const end = new Date(); end.setHours(23, 59, 59, 999);
      return { from: today.toISOString(), to: end.toISOString() };
    }
    if (range === 'week') {
      const end = new Date(today); end.setDate(end.getDate() + 7);
      return { from: today.toISOString(), to: end.toISOString() };
    }
    if (range === 'upcoming') return { from: today.toISOString(), sort: 'date' };
    return {};
  })();

  const { data, loading, refetch } = useFetch(() => hearingApi.list({ ...params, limit: 100 }), [range]);

  return (
    <>
      <PageHeader
        title="Hearings"
        subtitle="Hearing calendar & schedule"
        action={canManage && <button onClick={() => setShowForm(true)} className="btn-gold btn-sm">+ Schedule Hearing</button>}
      />

      <div className="mb-5 flex gap-2">
        {[['today', 'Today'], ['week', 'This Week'], ['upcoming', 'Upcoming'], ['all', 'All']].map(([v, label]) => (
          <button key={v} onClick={() => setRange(v)} className={`btn-sm ${range === v ? 'btn-navy' : 'btn-outline'}`}>{label}</button>
        ))}
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : data?.length ? (
          <ul className="divide-y divide-navy-50">
            {data.map((h) => (
              <li key={h._id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 flex-col items-center justify-center rounded-lg bg-navy-900 text-white">
                    <span className="text-lg font-bold leading-none">{new Date(h.date).getDate()}</span>
                    <span className="text-[10px] uppercase">{new Date(h.date).toLocaleString('en-IN', { month: 'short' })}</span>
                  </div>
                  <div>
                    <p className="font-medium text-navy-900">{h.case?.caseNumber} — {h.case?.title}</p>
                    <p className="text-xs text-navy-700/60">{h.time} · {h.court || h.case?.court} · {h.purpose || 'Hearing'}</p>
                  </div>
                </div>
                <span className="badge bg-navy-50 text-navy-700">{h.outcome}</span>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon="📅" title="No hearings in this range" />}
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Schedule Hearing">
        <HearingForm onSuccess={() => { setShowForm(false); refetch(); }} onCancel={() => setShowForm(false)} />
      </Modal>
    </>
  );
}

function HearingForm({ onSuccess, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { data: cases } = useFetch(() => caseApi.list({ limit: 100 }), []);

  const onSubmit = async (values) => {
    try {
      await hearingApi.create(values);
      toast.success('Hearing scheduled');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Case *</label>
        <select className="input" {...register('case', { required: 'Case is required' })}>
          <option value="">Select case</option>
          {(cases || []).map((c) => <option key={c._id} value={c._id}>{c.caseNumber} — {c.title}</option>)}
        </select>
        {errors.case && <p className="form-error">{errors.case.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Date *</label>
          <input type="date" className="input" {...register('date', { required: 'Date is required' })} />
          {errors.date && <p className="form-error">{errors.date.message}</p>}
        </div>
        <div>
          <label className="label">Time</label>
          <input className="input" placeholder="10:30 AM" {...register('time')} />
        </div>
      </div>
      <div>
        <label className="label">Court</label>
        <input className="input" {...register('court')} />
      </div>
      <div>
        <label className="label">Purpose</label>
        <input className="input" placeholder="Arguments, evidence..." {...register('purpose')} />
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea rows="2" className="input" {...register('notes')} />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-gold">{isSubmitting ? <Spinner size="sm" /> : 'Schedule'}</button>
      </div>
    </form>
  );
}
