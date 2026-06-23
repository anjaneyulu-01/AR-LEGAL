import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { caseApi, clientApi } from '../../services/index.js';
import { CASE_STATUS, CASE_TYPES, PRIORITY, COURT_TYPES, CASE_STAGES } from '../../utils/constants.js';
import Spinner from '../../components/ui/Spinner.jsx';

/** Create / edit a case. Pass `caseData` to edit, omit to create. */
export default function CaseForm({ caseData, onSuccess, onCancel }) {
  const isEdit = !!caseData;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: isEdit
      ? {
          ...caseData,
          client: caseData.client?._id || caseData.client,
          filingDate: caseData.filingDate?.slice(0, 10),
          nextHearingDate: caseData.nextHearingDate?.slice(0, 10),
        }
      : { status: 'New', priority: 'Medium', stage: 'Filing' },
  });
  const [clients, setClients] = useState([]);

  useEffect(() => {
    clientApi.list({ limit: 100 }).then((res) => setClients(res.data)).catch(() => {});
  }, []);

  const onSubmit = async (values) => {
    try {
      if (isEdit) {
        await caseApi.update(caseData._id, values);
        toast.success('Case updated');
      } else {
        await caseApi.create(values);
        toast.success('Case created');
      }
      onSuccess?.();
    } catch (err) {
      toast.error(err.message || 'Failed to save case');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Case Title *</label>
        <input className="input" {...register('title', { required: 'Title is required' })} />
        {errors.title && <p className="form-error">{errors.title.message}</p>}
      </div>

      {!isEdit && (
        <div>
          <label className="label">Client *</label>
          <select className="input" {...register('client', { required: 'Client is required' })}>
            <option value="">Select a client</option>
            {clients.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>)}
          </select>
          {errors.client && <p className="form-error">{errors.client.message}</p>}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Case Type *</label>
          <select className="input" {...register('caseType', { required: 'Type is required' })}>
            <option value="">Select type</option>
            {CASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.caseType && <p className="form-error">{errors.caseType.message}</p>}
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" {...register('status')}>
            {CASE_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Court</label>
          <input className="input" {...register('court')} placeholder="e.g. City Civil Court, Hyderabad" />
        </div>
        <div>
          <label className="label">Court Type</label>
          <select className="input" {...register('courtType')}>
            <option value="">Select court type</option>
            {COURT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Judge</label>
          <input className="input" {...register('judge')} />
        </div>
        <div>
          <label className="label">Case Stage</label>
          <select className="input" {...register('stage')}>
            {CASE_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">CNR Number</label>
          <input className="input uppercase" {...register('cnrNumber')} placeholder="eCourts CNR (optional)" />
        </div>
        <div>
          <label className="label">Act &amp; Section</label>
          <input className="input" {...register('actAndSection')} placeholder="e.g. IPC s.420; CPC s.9" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Priority</label>
          <select className="input" {...register('priority')}>
            {PRIORITY.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Filing Date</label>
          <input type="date" className="input" {...register('filingDate')} />
        </div>
        <div>
          <label className="label">Next Hearing</label>
          <input type="date" className="input" {...register('nextHearingDate')} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Opposing Party</label>
          <input className="input" {...register('opposingParty')} />
        </div>
        <div>
          <label className="label">Opposing Advocate</label>
          <input className="input" {...register('opposingAdvocate')} />
        </div>
      </div>

      <div>
        <label className="label">Description</label>
        <textarea rows="3" className="input" {...register('description')} />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-gold">
          {isSubmitting ? <Spinner size="sm" /> : isEdit ? 'Update Case' : 'Create Case'}
        </button>
      </div>
    </form>
  );
}
