import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const PublicRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  // If user is authenticated, redirect to main page, otherwise render the outlet (login/register)
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />;
};

export const AuthRedirect = ({ authenticatedPath, unauthenticatedPath }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ?
    <Navigate to={authenticatedPath} replace /> :
    <Navigate to={unauthenticatedPath} replace />;
};