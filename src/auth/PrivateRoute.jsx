import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import SplashScreen from '../components/SplashScreen';

// requiredRole é opcional: use para telas restritas a ADMIN, por exemplo
// <Route element={<PrivateRoute requiredRole="ADMIN" />}>...
export default function PrivateRoute({ requiredRole }) {
  const { isAuthenticated, hasRole, loading } = useAuth();

  if (loading) return <SplashScreen label="Carregando sessão..." />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole && !hasRole(requiredRole)) return <Navigate to="/" replace />;

  return <Outlet />;
}
