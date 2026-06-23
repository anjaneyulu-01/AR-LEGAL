import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, Modal, PriorityBadge } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { taskApi, userApi, caseApi } from '../../services/index.js';
import { PRIORITY, TASK_STATUS } from '../../utils/constants.js';
import { formatDate } from '../../utils/format.js';

const STATUS_STYLE = {
  Pending: 'bg-amber-100 text-amber-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
};

export default function Tasks() {
  const { role } = useAuth();
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const { data, loading, refetch } = useFetch(() => taskApi.list({ status: statusFilter, limit: 100 }), [statusFilter]);

  const cycleStatus = async (t) => {
    const order = TASK_STATUS;
    const next = order[(order.indexOf(t.status) + 1) % order.length];
    try {
      await taskApi.update(t._id, { status: next });
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title={role === 'staff' ? 'My Tasks' : 'Tasks'}
        subtitle="Assign and track work"
        action={<button onClick={() => setShowForm(true)} className="btn-gold btn-sm">+ New Task</button>}
      />

      <div className="mb-5 flex gap-2">
        {['', ...TASK_STATUS].map((s) => (
          <button key={s || 'all'} onClick={() => setStatusFilter(s)} className={`btn-sm ${statusFilter === s ? 'btn-navy' : 'btn-outline'}`}>{s || 'All'}</button>
        ))}
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : data?.length ? (
          <ul className="divide-y divide-navy-50">
            {data.map((t) => (
              <li key={t._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-start gap-3">
                  <button onClick={() => cycleStatus(t)} className={`badge mt-0.5 ${STATUS_STYLE[t.status]}`} title="Click to advance status">
                    {t.status}
                  </button>
                  <div>
                    <p className="font-medium text-navy-900">{t.title}</p>
                    <p className="text-xs text-navy-700/60">
                      {t.case?.caseNumber ? `${t.case.caseNumber} · ` : ''}
                      {t.assignedTo?.name} · Due {formatDate(t.dueDate)}
                    </p>
                  </div>
                </div>
                <PriorityBadge priority={t.priority} />
              </li>
            ))}
          </ul>
        ) : <EmptyState icon="✅" title="No tasks" subtitle="Create a task to assign work." />}
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="New Task">
        <TaskForm onSuccess={() => { setShowForm(false); refetch(); }} onCancel={() => setShowForm(false)} />
      </Modal>
    </>
  );
}

function TaskForm({ onSuccess, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { priority: 'Medium' } });
  const { data: staff } = useFetch(() => userApi.staff(), []);
  const { data: cases } = useFetch(() => caseApi.list({ limit: 100 }), []);

  const onSubmit = async (values) => {
    try {
      const payload = { ...values };
      if (!payload.case) delete payload.case;
      await taskApi.create(payload);
      toast.success('Task created & assigned');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Title *</label>
        <input className="input" {...register('title', { required: 'Title is required' })} />
        {errors.title && <p className="form-error">{errors.title.message}</p>}
      </div>
      <div>
        <label className="label">Assign To *</label>
        <select className="input" {...register('assignedTo', { required: 'Assignee is required' })}>
          <option value="">Select staff</option>
          {(staff || []).map((s) => <option key={s._id} value={s._id}>{s.name} — {s.designation || s.role}</option>)}
        </select>
        {errors.assignedTo && <p className="form-error">{errors.assignedTo.message}</p>}
      </div>
      <div>
        <label className="label">Related Case (optional)</label>
        <select className="input" {...register('case')}>
          <option value="">None</option>
          {(cases || []).map((c) => <option key={c._id} value={c._id}>{c.caseNumber} — {c.title}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Priority</label>
          <select className="input" {...register('priority')}>
            {PRIORITY.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Due Date</label>
          <input type="date" className="input" {...register('dueDate')} />
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea rows="3" className="input" {...register('description')} />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-gold">{isSubmitting ? <Spinner size="sm" /> : 'Create Task'}</button>
      </div>
    </form>
  );
}
