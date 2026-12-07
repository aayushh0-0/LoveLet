import * as React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import Card from '../components/ui/Card';
import WaxSeal from '../components/ui/WaxSeal';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import { useAuthStore } from '../stores/auth';

interface LoginLocationState {
  from?: string;
}

const LoginPage: React.FC = () => {
  const location = useLocation();
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);
  const isConfigured = useAuthStore((state) => state.isConfigured);
  const state = (location.state ?? {}) as LoginLocationState;
  const redirectTarget = state.from && state.from.startsWith('/') ? state.from : '/dashboard';

  if (status === 'authenticated') {
    return <Navigate to={redirectTarget} replace />;
  }

  return (
    <section className="min-h-[calc(100vh-160px)] flex items-center justify-center px-6 py-16">
      <Card variant="paper" padding="lg" className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <WaxSeal size={60} color="#FF3EA5" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-body uppercase tracking-[0.2em] text-al-muted">
            Aesthetic Letters Account
          </span>
          <h1 className="text-3xl font-display font-bold text-al-forest-deep">
            Sign in to Your Keepsake Box
          </h1>
          <p className="text-sm font-body text-al-muted leading-relaxed">
            Use Google Sign-In to save drafts to the cloud, open your letter dashboard, and publish shareable letters.
          </p>
        </div>

        {!isConfigured && (
          <div
            role="status"
            className="text-xs font-body text-al-ink bg-al-parchment border border-al-border rounded-xl px-4 py-3 text-left"
          >
            Supabase credentials are not configured in this environment yet. You can still compose and preview letters locally without signing in.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="text-xs font-body text-al-hot-pink bg-al-hot-pink/10 border border-al-hot-pink/30 rounded-xl px-4 py-3 text-left"
          >
            {error}
          </div>
        )}

        <GoogleSignInButton />

        <div className="pt-2 border-t border-al-border/50">
          <Link
            to="/create"
            className="text-sm font-body text-al-forest hover:text-al-hot-pink underline underline-offset-4 transition-colors"
          >
            Continue drafting locally on /create without signing in →
          </Link>
        </div>
      </Card>
    </section>
  );
};

export default LoginPage;
