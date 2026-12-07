import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Card from '../ui/Card';
import { useAuthStore } from '../../stores/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();
  const status = useAuthStore((state) => state.status);

  if (status === 'idle' || status === 'loading') {
    return (
      <section className="min-h-[60vh] flex items-center justify-center px-6 py-16">
        <Card variant="paper" padding="lg" className="max-w-md w-full text-center space-y-2">
          <p className="font-display text-xl font-semibold text-al-forest-deep">
            Verifying your stationery session...
          </p>
          <p className="text-sm font-body text-al-muted">
            Please wait a moment while we restore your account.
          </p>
        </Card>
      </section>
    );
  }

  if (status !== 'authenticated') {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
