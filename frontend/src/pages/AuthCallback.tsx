import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth';
import { useEditorStore } from '../stores/editor';

const AuthCallbackPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const consumePendingIntent = useAuthStore((state) => state.consumePendingIntent);
  const hydrateDraftFromStorage = useEditorStore((state) => state.hydrateDraftFromStorage);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;

    async function completeOAuthCallback() {
      const searchParams = new URLSearchParams(location.search);
      const oauthError =
        searchParams.get('error_description') || searchParams.get('error');

      if (oauthError) {
        if (active) setErrorMessage(oauthError);
        return;
      }

      if (!supabase) {
        if (active) {
          setErrorMessage(
            'Supabase authentication is not configured in this environment.'
          );
        }
        return;
      }

      const code = searchParams.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error && active) {
          // If PKCE code was already exchanged automatically, verify session before failing
          const sessionCheck = await supabase.auth.getSession();
          if (!sessionCheck.data.session) {
            setErrorMessage(error.message);
            return;
          }
        }
      } else {
        const { error } = await supabase.auth.getSession();
        if (error && active) {
          setErrorMessage(error.message);
          return;
        }
      }

      // Restore any local draft preserved prior to OAuth redirect
      hydrateDraftFromStorage(null);
      const intent = consumePendingIntent();
      const target = intent?.returnTo || '/dashboard';
      if (active) {
        navigate(target, { replace: true });
      }
    }

    void completeOAuthCallback();
    return () => {
      active = false;
    };
  }, [location.search, consumePendingIntent, hydrateDraftFromStorage, navigate]);

  return (
    <section className="min-h-[60vh] flex items-center justify-center px-6 py-16">
      <Card variant="paper" padding="lg" className="max-w-md w-full text-center space-y-4">
        {errorMessage ? (
          <>
            <h1 className="text-2xl font-display font-bold text-al-forest-deep">
              Sign-In Could Not Be Completed
            </h1>
            <p className="text-sm font-body text-al-hot-pink">{errorMessage}</p>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                className="text-sm font-body font-semibold text-al-forest underline underline-offset-4"
              >
                Try signing in again
              </Link>
              <Link
                to="/create"
                className="text-sm font-body text-al-muted underline underline-offset-4"
              >
                Return to your local draft
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-display font-bold text-al-forest-deep">
              Completing Google Sign-In...
            </h1>
            <p className="text-sm font-body text-al-muted">
              Restoring your session and any local letter draft.
            </p>
          </>
        )}
      </Card>
    </section>
  );
};

export default AuthCallbackPage;
