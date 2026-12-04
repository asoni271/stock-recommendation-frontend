import { type ReactNode } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/core/auth/useAuth';

interface GuestRouteProps {
  children: ReactNode;
}

const resolveSafeRedirect = (rawRedirect: string | null): string => {
  if (!rawRedirect || !rawRedirect.startsWith('/') || rawRedirect.startsWith('//')) {
    return '/stocks';
  }
  return rawRedirect;
};

export function GuestRoute({ children }: GuestRouteProps) {
  const { isAuthenticated, isInitializing } = useAuth();
  const [searchParams] = useSearchParams();

  if (isInitializing) {
    return (
      <div className="guard-loading" role="status" aria-live="polite">
        <div className="spinner" />
        <span>Loading session...</span>
      </div>
    );
  }

  if (isAuthenticated) {
    const destination = resolveSafeRedirect(searchParams.get('redirect'));
    return <Navigate to={destination} replace />;
  }

  return <>{children}</>;
}
