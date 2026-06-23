import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-900 px-6 text-center">
      <p className="font-serif text-7xl font-bold text-gold-500">404</p>
      <h1 className="mt-4 font-serif text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 max-w-md text-white/60">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-gold mt-8">Back to Home</Link>
    </div>
  );
}
