import { Navigate } from 'react-router-dom';
import { useAuth, ROLE_HOME } from '../context/AuthContext.jsx';

/** Sends an authenticated user from /app to their role's home. */
export default function RoleRedirect() {
  const { role } = useAuth();
  return <Navigate to={ROLE_HOME[role] || '/login'} replace />;
}
