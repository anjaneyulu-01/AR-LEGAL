import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell.jsx';
import { authApi } from '../../services/index.js';
import Spinner from '../../components/ui/Spinner.jsx';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');

  const onSubmit = async (data) => {
    try {
      const res = await authApi.forgotPassword(data);
      setSent(true);
      // In non-production the API returns the token to ease testing.
      if (res.data?.resetToken) setDevToken(res.data.resetToken);
    } catch (err) {
      toast.error(err.message || 'Request failed');
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link"
      footer={<Link to="/login" className="font-semibold text-gold-600 hover:underline">Back to sign in</Link>}
    >
      {sent ? (
        <div className="rounded-lg bg-green-50 p-5 text-sm text-green-800">
          <p className="font-semibold">Check your email</p>
          <p className="mt-1">If an account exists for that email, a password reset link has been sent.</p>
          {devToken && (
            <p className="mt-3 break-all text-xs text-navy-700">
              Dev reset link:{' '}
              <Link className="text-gold-600 underline" to={`/reset-password/${devToken}`}>
                /reset-password/{devToken.slice(0, 12)}…
              </Link>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" {...register('email', { required: 'Email is required' })} />
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
            {isSubmitting ? <Spinner size="sm" /> : 'Send Reset Link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
