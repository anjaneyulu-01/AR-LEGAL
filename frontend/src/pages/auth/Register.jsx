import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { register: signup } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async ({ confirmPassword, ...data }) => {
    void confirmPassword;
    try {
      await signup(data);
      toast.success('Account created! Welcome to AR LEGAL.');
      navigate('/portal', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register as a client to track your cases online"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-gold-600 hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Full Name</label>
          <input className="input" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" {...register('email', { required: 'Email is required' })} />
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" {...register('phone')} />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })} />
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label">Confirm Password</label>
          <input className="input" type="password" {...register('confirmPassword', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
          {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
          {isSubmitting ? <Spinner size="sm" /> : 'Create Account'}
        </button>
      </form>
    </AuthShell>
  );
}
