import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { userApi, caseApi } from '../../services/index.js';

export default function AssignModal({ open, onClose, caseDoc, onSuccess }) {
  const [staff, setStaff] = useState([]);
  const [lead, setLead] = useState(caseDoc?.leadLawyer?._id || '');
  const [supporting, setSupporting] = useState((caseDoc?.supportingLawyers || []).map((s) => s._id));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) userApi.staff().then((res) => setStaff(res.data)).catch(() => {});
  }, [open]);

  const toggleSupport = (id) =>
    setSupporting((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const submit = async () => {
    if (!lead) return toast.error('Select a lead lawyer');
    setBusy(true);
    try {
      await caseApi.assign(caseDoc._id, { leadLawyer: lead, supportingLawyers: supporting.filter((s) => s !== lead) });
      toast.success('Case assigned & team notified');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message || 'Assignment failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Assign Case">
      <div className="space-y-4">
        <div>
          <label className="label">Lead Lawyer *</label>
          <select className="input" value={lead} onChange={(e) => setLead(e.target.value)}>
            <option value="">Select lead</option>
            {staff.map((s) => <option key={s._id} value={s._id}>{s.name} — {s.designation || s.role}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Supporting Lawyers</label>
          <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-navy-100 p-2">
            {staff.filter((s) => s._id !== lead).map((s) => (
              <label key={s._id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-navy-50">
                <input type="checkbox" checked={supporting.includes(s._id)} onChange={() => toggleSupport(s._id)} />
                {s.name} <span className="text-xs text-navy-700/50">{s.designation || s.role}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="btn-outline">Cancel</button>
          <button onClick={submit} disabled={busy} className="btn-gold">{busy ? <Spinner size="sm" /> : 'Assign'}</button>
        </div>
      </div>
    </Modal>
  );
}
