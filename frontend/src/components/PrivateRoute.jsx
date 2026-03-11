import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) {
    // Redirect to their own dashboard
    const redirects = { citizen: '/citizen', worker: '/worker', champion: '/champion', admin: '/admin' };
    return <Navigate to={redirects[user.role] || '/'} replace />;
  }
  return children;
}
