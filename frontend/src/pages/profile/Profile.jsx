import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader.jsx';
import { Card, Avatar } from '../../components/ui/index.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { authApi } from '../../services/index.js';

export default function Profile() {
  const { user, refresh } = useAuth();

  const profileForm = useForm({ defaultValues: { name: user?.name, phone: user?.phone, bio: user?.bio, qualification: user?.qualification } });
  const pwForm = useForm();

  const saveProfile = async (values) => {
    try {
      await authApi.updateProfile(values);
      await refresh();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const changePassword = async (values) => {
    try {
      await authApi.updatePassword(values);
      toast.success('Password changed');
      pwForm.reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="My Profile" subtitle="Manage your account" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="text-center lg:col-span-1">
          <div className="flex flex-col items-center">
            <Avatar name={user?.name} src={user?.photo} size="lg" />
            <h3 className="mt-3 font-serif text-lg font-semibold text-navy-900">{user?.name}</h3>
            <p className="text-sm text-gold-600">{user?.designation || user?.role}</p>
            <p className="mt-1 text-xs text-navy-700/60">{user?.email}</p>
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Edit Profile</h3>
            <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Name</label>
                  <input className="input" {...profileForm.register('name', { required: true })} />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" {...profileForm.register('phone')} />
                </div>
              </div>
              {user?.role !== 'client' && (
                <>
                  <div>
                    <label className="label">Qualification</label>
                    <input className="input" {...profileForm.register('qualification')} />
                  </div>
                  <div>
                    <label className="label">Bio</label>
                    <textarea rows="3" className="input" {...profileForm.register('bio')} />
                  </div>
                </>
              )}
              <button type="submit" disabled={profileForm.formState.isSubmitting} className="btn-gold">
                {profileForm.formState.isSubmitting ? <Spinner size="sm" /> : 'Save Changes'}
              </button>
            </form>
          </Card>

          <Card>
            <h3 className="mb-4 font-serif text-lg font-semibold text-navy-900">Change Password</h3>
            <form onSubmit={pwForm.handleSubmit(changePassword)} className="space-y-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" className="input" {...pwForm.register('currentPassword', { required: true })} />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input" {...pwForm.register('newPassword', { required: true, minLength: { value: 8, message: 'Min 8 characters' } })} />
                {pwForm.formState.errors.newPassword && <p className="form-error">{pwForm.formState.errors.newPassword.message}</p>}
              </div>
              <button type="submit" disabled={pwForm.formState.isSubmitting} className="btn-navy">
                {pwForm.formState.isSubmitting ? <Spinner size="sm" /> : 'Update Password'}
              </button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
