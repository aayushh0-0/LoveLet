import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  Flower2,
  Home as HomeIcon,
  Layers,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PenLine,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from '../../../../hooks/useMedia';
import { useAuthStore } from '../../../../stores/auth';
import { useUIStore } from '../../../../stores/ui';

function getUserInitials(fullName: string | null | undefined, email: string | null | undefined): string {
  const source = (fullName || email || 'AL').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

interface NavLinkItem {
  to: string;
  label: string;
  Icon: LucideIcon;
}

const LOVELET_LOGO_SRC = '/assets/brand/lovelet-logo.png';

const NAV_LINKS: NavLinkItem[] = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/gallery', label: 'Gallery', Icon: Layers },
  { to: '/create', label: 'Create', Icon: PenLine },
  { to: '/bouquet', label: 'Bouquet Studio', Icon: Flower2 },
  { to: '/dashboard', label: 'My Letters', Icon: Mail },
];

function BotanicalSprig({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 88 72"
      className={`garden-header-sprig garden-header-sprig-${side}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M18 58C28 42 40 30 62 18" stroke="#7FA36A" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M34 40C28 28 30 18 40 12C42 24 40 34 34 40Z" fill="#8FBF78" />
      <path d="M48 30C54 18 66 14 74 18C66 26 58 30 48 30Z" fill="#A4D08A" />
      <circle cx="22" cy="50" r="5.5" fill="#F4F7F2" />
      <circle cx="22" cy="50" r="2.2" fill="#E8C872" />
      <circle cx="58" cy="24" r="4.5" fill="#F7FBFF" />
      <circle cx="58" cy="24" r="1.8" fill="#D6BD8A" />
    </svg>
  );
}

const GardenHeader: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  const authStatus = useAuthStore((state) => state.status);
  const authUser = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const openAuthModal = useAuthStore((state) => state.openAuthModal);
  const triggerCreateNavigationWarning = useUIStore((state) => state.triggerCreateNavigationWarning);

  const profileMenuRef = React.useRef<HTMLDivElement | null>(null);
  const notificationsRef = React.useRef<HTMLDivElement | null>(null);
  const isAuthenticated = authStatus === 'authenticated';
  const userInitials = getUserInitials(authUser?.fullName, authUser?.email);

  React.useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileMenuOpen(false);
    setIsNotificationsOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    if (!isProfileMenuOpen && !isNotificationsOpen) return undefined;

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setIsProfileMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setIsNotificationsOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isProfileMenuOpen, isNotificationsOpen]);

  const handleCreateNavClick = React.useCallback(() => {
    setIsMenuOpen(false);
    if (authStatus !== 'authenticated') {
      triggerCreateNavigationWarning();
    }
  }, [authStatus, triggerCreateNavigationWarning]);

  const isRouteActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <header data-testid="garden-header" className="garden-header">
      <nav aria-label="LoveLet primary navigation" className="garden-header-bar">
        <BotanicalSprig side="left" />
        <BotanicalSprig side="right" />
        <span className="garden-header-crest" aria-hidden="true" />

        <div className="garden-header-row">
          <Link to="/" aria-label="LoveLet - Home" className="garden-header-logo">
            <img src={LOVELET_LOGO_SRC} alt="LoveLet" />
          </Link>

          <div className="garden-header-links">
            {NAV_LINKS.map(({ to, label, Icon }) => {
              const isActive = isRouteActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={to === '/create' ? handleCreateNavClick : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`garden-header-link${isActive ? ' is-active' : ''}`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>

          <div className="garden-header-actions">
            {isAuthenticated ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen((prev) => !prev);
                    setIsNotificationsOpen(false);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={isProfileMenuOpen}
                  className="garden-header-signin"
                >
                  <span className="garden-header-avatar">{userInitials}</span>
                  <span className="hidden xl:inline max-w-[120px] truncate">
                    {authUser?.fullName || authUser?.email}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {isProfileMenuOpen && (
                  <div role="menu" className="garden-header-menu">
                    <Link to="/dashboard" role="menuitem" onClick={() => setIsProfileMenuOpen(false)}>
                      My Letters
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        void signOut();
                      }}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="garden-header-signin">
                <LogIn className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            <div ref={notificationsRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={isNotificationsOpen}
                onClick={() => {
                  setIsNotificationsOpen((prev) => !prev);
                  setIsProfileMenuOpen(false);
                }}
                className="garden-header-bell"
              >
                <Bell className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </button>
              {isNotificationsOpen && (
                <div role="region" aria-label="Studio notifications" className="garden-header-menu garden-header-notes">
                  <p className="garden-header-notes-title">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Studio Notes
                  </p>
                  <p>
                    {isAuthenticated
                      ? 'Your Keepsake Box is connected. Drafts automatically sync to your cloud library while you write.'
                      : 'Sign in with Google to safeguard drafts in your cloud Keepsake Box and publish shareable recipient links.'}
                  </p>
                  {!isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        openAuthModal(
                          'Sign in with Google to save drafts to your cloud Keepsake Box and share keepsake links.',
                          { action: 'cloud-save', returnTo: `${location.pathname}${location.search}` }
                        );
                      }}
                    >
                      Sign In with Google
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className="garden-header-toggle"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            aria-controls="garden-mobile-nav"
          >
            {isMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              id="garden-mobile-nav"
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
              className="garden-header-drawer"
            >
              {NAV_LINKS.map(({ to, label, Icon }) => (
                <button
                  key={to}
                  type="button"
                  onClick={() => {
                    if (to === '/create' && authStatus !== 'authenticated') {
                      triggerCreateNavigationWarning();
                    }
                    navigate(to);
                    setIsMenuOpen(false);
                  }}
                  aria-current={isRouteActive(to) ? 'page' : undefined}
                  className={`garden-header-drawer-link${isRouteActive(to) ? ' is-active' : ''}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    void signOut();
                  }}
                  className="garden-header-drawer-link"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    navigate('/login');
                    setIsMenuOpen(false);
                  }}
                  className="garden-header-drawer-link is-active"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default GardenHeader;
