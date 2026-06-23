import { useForm } from 'react-hook-form';
import { Link, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell.jsx';
import { authApi } from '../../services/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_HOME } from '../../context/AuthContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async ({ password }) => {
    try {
      const res = await authApi.resetPassword(token, { password });
      localStorage.setItem('ar_token', res.data.token);
      setUser(res.data.user);
      toast.success('Password reset successful');
      navigate(ROLE_HOME[res.data.user.role] || '/app', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Reset failed. The link may have expired.');
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password for your account"
      footer={<Link to="/login" className="font-semibold text-gold-600 hover:underline">Back to sign in</Link>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">New Password</label>
          <input className="input" type="password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })} />
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label">Confirm Password</label>
          <input className="input" type="password" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
          {errors.confirm && <p className="form-error">{errors.confirm.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
          {isSubmitting ? <Spinner size="sm" /> : 'Reset Password'}
        </button>
      </form>
    </AuthShell>
  );
}
