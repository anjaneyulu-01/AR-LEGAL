import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, Modal, Avatar } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { clientApi } from '../../services/index.js';
import { formatDate } from '../../utils/format.js';

export default function ClientsList() {
  const { role } = useAuth();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [portalFor, setPortalFor] = useState(null);

  const { data, loading, refetch } = useFetch(() => clientApi.list({ search, limit: 50 }), [search]);

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle="Manage client records and portal access"
        action={<button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-gold btn-sm">+ New Client</button>}
      />

      <Card className="mb-5">
        <input className="input" placeholder="Search clients by name, phone, company..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </Card>

      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs uppercase tracking-wider text-navy-700/60">
                  <th className="pb-3">Client</th><th className="pb-3">Contact</th><th className="pb-3">Type</th>
                  <th className="pb-3">Portal</th><th className="pb-3">Added</th><th className="pb-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {data.map((cl) => (
                  <tr key={cl._id} className="hover:bg-navy-50/40">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={cl.name} size="sm" />
                        <div>
                          <p className="font-medium text-navy-900">{cl.name}</p>
                          {cl.company && <p className="text-xs text-navy-700/60">{cl.company}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-navy-700">
                      <p>{cl.phone}</p>
                      <p className="text-xs text-navy-700/60">{cl.email || '—'}</p>
                    </td>
                    <td className="py-3"><span className="badge bg-navy-50 text-navy-700">{cl.type}</span></td>
                    <td className="py-3">
                      {cl.user ? <span className="badge bg-green-100 text-green-700">Active</span>
                        : <button onClick={() => setPortalFor(cl)} className="text-xs font-medium text-gold-600 hover:underline">Grant access</button>}
                    </td>
                    <td className="py-3 text-navy-700">{formatDate(cl.createdAt)}</td>
                    <td className="py-3 text-right">
                      <button onClick={() => { setEditing(cl); setShowForm(true); }} className="text-xs font-medium text-navy-700 hover:text-gold-600">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="👥" title="No clients found" subtitle="Add your first client to get started." />}
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Client' : 'New Client'}>
        <ClientForm client={editing} onSuccess={() => { setShowForm(false); refetch(); }} onCancel={() => setShowForm(false)} />
      </Modal>

      <PortalModal client={portalFor} onClose={() => setPortalFor(null)} onSuccess={() => { setPortalFor(null); refetch(); }} />
    </>
  );
}

function ClientForm({ client, onSuccess, onCancel }) {
  const isEdit = !!client;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: client || { type: 'Individual' } });

  const onSubmit = async (values) => {
    try {
      if (isEdit) await clientApi.update(client._id, values);
      else await clientApi.create(values);
      toast.success(isEdit ? 'Client updated' : 'Client added');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Name *</label>
        <input className="input" {...register('name', { required: 'Name is required' })} />
        {errors.name && <p className="form-error">{errors.name.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Phone *</label>
          <input className="input" {...register('phone', { required: 'Phone is required' })} />
          {errors.phone && <p className="form-error">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" {...register('email')} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Type</label>
          <select className="input" {...register('type')}>
            <option>Individual</option><option>Corporate</option>
          </select>
        </div>
        <div>
          <label className="label">Company</label>
          <input className="input" {...register('company')} />
        </div>
      </div>
      <div>
        <label className="label">Address</label>
        <input className="input" {...register('address')} />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-gold">{isSubmitting ? <Spinner size="sm" /> : 'Save'}</button>
      </div>
    </form>
  );
}

function PortalModal({ client, onClose, onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const res = await clientApi.grantPortal(client._id, { email: email || client.email, password: password || undefined });
      toast.success(res.message || 'Portal access granted');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={!!client} onClose={onClose} title="Grant Portal Access">
      {client && (
        <div className="space-y-4">
          <p className="text-sm text-navy-700/80">Create a login for <strong>{client.name}</strong> to access the client portal.</p>
          <div>
            <label className="label">Login Email</label>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={client.email || 'client@example.com'} />
          </div>
          <div>
            <label className="label">Temporary Password (optional)</label>
            <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Auto-generated if blank" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="btn-outline">Cancel</button>
            <button onClick={submit} disabled={busy} className="btn-gold">{busy ? <Spinner size="sm" /> : 'Grant Access'}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
