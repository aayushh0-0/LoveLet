import * as React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY } from '../stores/editor';

const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const hasLocalDraft = React.useMemo(() => {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return Boolean(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY));
  }, []);

  return (
    <section className="min-h-[calc(100vh-160px)] pt-14 pb-24 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName || user.email}
                className="w-12 h-12 rounded-full border border-al-antique-gold object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-al-sage border border-al-antique-gold flex items-center justify-center font-display font-bold text-al-forest-deep">
                {(user?.fullName || user?.email || 'A').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-display font-bold text-al-forest-deep">
                {user?.fullName ? `${user.fullName}'s Letters` : 'Your Letters Dashboard'}
              </h1>
              <p className="text-sm font-body text-al-muted">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="primary" size="md" asChild>
              <Link to="/create">Open Letter Editor</Link>
            </Button>
            <Button type="button" variant="secondary" size="md" onClick={() => void signOut()}>
              Sign Out
            </Button>
          </div>
        </div>

        <Card variant="paper" padding="lg" className="space-y-4">
          <span className="inline-block text-xs font-body uppercase tracking-[0.2em] text-al-muted">
            Authenticated Keepsake Workspace
          </span>
          <h2 className="text-2xl font-display font-bold text-al-forest-deep">
            Your Cloud Dashboard Is Ready
          </h2>
          <p className="text-sm font-body text-al-ink leading-relaxed max-w-2xl">
            Your Google session is verified. Cloud letter CRUD, cross-device draft sync, media uploads, and public publishing links will be connected in Phase 3.
          </p>

          {hasLocalDraft && (
            <div className="p-4 rounded-xl bg-al-sage/30 border border-al-sage flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-body text-al-forest-deep">
                You have an active local letter draft saved in this browser.
              </p>
              <Button variant="tertiary" size="sm" asChild>
                <Link to="/create">Resume Local Draft</Link>
              </Button>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
};

export default DashboardPage;
