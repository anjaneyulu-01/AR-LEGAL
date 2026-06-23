import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell.jsx';
import { useAuth, ROLE_HOME } from '../../context/AuthContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (data) => {
    try {
      const user = await login(data);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const dest = location.state?.from?.pathname || ROLE_HOME[user.role] || '/app';
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed');
    }
  };

  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your AR LEGAL dashboard"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-gold-600 hover:underline">Register</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" placeholder="you@example.com" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-gold-600 hover:underline">Forgot password?</Link>
          </div>
          <input className="input" type="password" placeholder="••••••••" {...register('password', { required: 'Password is required' })} />
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
          {isSubmitting ? <Spinner size="sm" /> : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 rounded-lg bg-navy-50 p-4 text-xs text-navy-700/80">
        <p className="font-semibold text-navy-900">Demo accounts (after seeding):</p>
        <p className="mt-1">Admin: admin@arlegal.in</p>
        <p>Client: client@arlegal.in</p>
        <p>Password: Admin@12345</p>
      </div>
    </AuthShell>
  );
}
