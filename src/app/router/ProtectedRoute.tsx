import { type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/core/auth/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: readonly string[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, hasAnyRole } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="guard-loading" role="status" aria-live="polite">
        <div className="spinner" />
        <span>Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    const loginPath = `/login?redirect=${encodeURIComponent(returnTo)}`;
    return <Navigate to={loginPath} replace />;
  }

  if (requiredRoles && requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    return (
      <div className="page-container">
        <div className="state-card state-card--error">
          <ShieldAlert size={36} className="state-card__icon" aria-hidden="true" />
          <h1 className="state-card__title">Access Denied</h1>
          <p className="state-card__message">
            Your account does not have the required permissions ({requiredRoles.join(', ')}) to view this page.
          </p>
          <Link to="/stocks" className="btn btn--primary">
            Back to Stocks
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
