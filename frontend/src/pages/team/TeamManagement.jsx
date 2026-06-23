import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, EmptyState, Modal, Avatar } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import useFetch from '../../hooks/useFetch.js';
import { userApi, imageApi } from '../../services/index.js';

const DESIGNATIONS = ['Founder', 'Senior Associate', 'Junior Associate', 'Clerk'];

export default function TeamManagement() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { data, loading, refetch } = useFetch(() => userApi.list({ role: 'staff', limit: 100 }), []);

  const remove = async (u) => {
    if (!window.confirm(`Permanently delete ${u.name}? This cannot be undone.`)) return;
    try {
      const res = await userApi.remove(u._id);
      const moved = res?.data?.unassignedLeadCases || 0;
      toast.success(moved ? `Member deleted · ${moved} case(s) moved to unassigned` : 'Member deleted');
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Team Management"
        subtitle="Manage employees, roles and visibility"
        action={<button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-gold btn-sm">+ Add Member</button>}
      />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : data?.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((u) => (
            <Card key={u._id}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} src={u.photo} size="lg" />
                  <div>
                    <p className="font-serif text-lg font-semibold text-navy-900">{u.name}</p>
                    <p className="text-sm text-gold-600">{u.designation || 'Staff'}</p>
                  </div>
                </div>
                {!u.isActive && <span className="badge bg-red-100 text-red-700">Inactive</span>}
              </div>
              <div className="mt-4 space-y-1 text-sm text-navy-700/80">
                <p>✉️ {u.email}</p>
                {u.phone && <p>📞 {u.phone}</p>}
                {u.experienceYears ? <p>⏳ {u.experienceYears}+ yrs experience</p> : null}
                <p>{u.isPublic ? '👁 Shown on website' : '🔒 Internal only'}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => { setEditing(u); setShowForm(true); }} className="btn-outline btn-sm flex-1">Edit</button>
                <button onClick={() => remove(u)} className="btn-sm btn flex-1 bg-red-50 text-red-600 hover:bg-red-100">Delete</button>
              </div>
            </Card>
          ))}
        </div>
      ) : <EmptyState icon="⚖️" title="No team members" subtitle="Add your first employee." />}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Member' : 'Add Team Member'} maxWidth="max-w-xl">
        <MemberForm member={editing} onSuccess={() => { setShowForm(false); refetch(); }} onCancel={() => setShowForm(false)} />
      </Modal>
    </>
  );
}

function MemberForm({ member, onSuccess, onCancel }) {
  const isEdit = !!member;
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(member?.photo || null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: isEdit ? member : { role: 'staff', designation: 'Junior Associate', isPublic: true },
  });

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be 2 MB or smaller');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values) => {
    try {
      // Upload the photo to Atlas first (if a new one was chosen), then save
      // the returned URL onto the member. Otherwise keep the existing photo.
      let photo = member?.photo;
      if (photoFile) {
        const fd = new FormData();
        fd.append('image', photoFile);
        const res = await imageApi.upload(fd);
        photo = res.data.url;
      }
      const payload = {
        ...values,
        photo,
        experienceYears: values.experienceYears ? Number(values.experienceYears) : undefined,
      };
      if (isEdit) await userApi.update(member._id, payload);
      else await userApi.create(payload);
      toast.success(isEdit ? 'Member updated' : 'Member added');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex items-center gap-4">
        <Avatar name={member?.name || '?'} src={photoPreview} size="lg" />
        <div>
          <label className="label">Photo</label>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handlePhotoChange}
            className="block w-full text-sm text-navy-700 file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-gold-500 hover:file:bg-navy-800"
          />
          <p className="mt-1 text-xs text-navy-500">JPG, PNG or WebP · max 2 MB</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Name *</label>
          <input className="input" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label">Email *</label>
          <input className="input" type="email" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
      </div>
      {!isEdit && (
        <div>
          <label className="label">Temporary Password *</label>
          <input className="input" type="text" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' } })} />
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Designation</label>
          <select className="input" {...register('designation')}>
            {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input" {...register('role')}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Qualification</label>
          <input className="input" {...register('qualification')} placeholder="LL.B." />
        </div>
        <div>
          <label className="label">Experience (years)</label>
          <input className="input" type="number" min="0" {...register('experienceYears')} />
        </div>
      </div>
      <div>
        <label className="label">Short Bio</label>
        <textarea rows="3" className="input" {...register('bio')} />
      </div>
      <label className="flex items-center gap-2 text-sm text-navy-700">
        <input type="checkbox" {...register('isPublic')} /> Show this member on the public website
      </label>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-gold">{isSubmitting ? <Spinner size="sm" /> : 'Save'}</button>
      </div>
    </form>
  );
}
