import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  ChevronDown,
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
import { useAuthStore } from '../../stores/auth';
import { useUIStore } from '../../stores/ui';
import { useReducedMotion } from '../../hooks/useMedia';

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

const NAV_LINKS: NavLinkItem[] = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/gallery', label: 'Gallery', Icon: Layers },
  { to: '/create', label: 'Create', Icon: PenLine },
  { to: '/dashboard', label: 'My Letters', Icon: Mail },
];

const Header = React.memo(() => {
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
  const triggerCreateNavigationWarning = useUIStore(
    (state) => state.triggerCreateNavigationWarning
  );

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
    setIsProfileMenuOpen(false);
    setIsNotificationsOpen(false);
    if (authStatus !== 'authenticated') {
      triggerCreateNavigationWarning();
    }
  }, [authStatus, triggerCreateNavigationWarning]);

  const isRouteActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="relative z-30 w-full px-3 sm:px-6 pt-3 pb-2 bg-transparent">
      <nav
        aria-label="Aesthetic Letters primary navigation"
        className="navbar-parchment relative mx-auto w-full max-w-[1380px] rounded-[18px] border-[1.5px] border-[#C9A86A] px-3 sm:px-4 lg:px-5 py-2 sm:py-2.5 overflow-visible"
      >
        {/* Fine Antique-Gold Inner Double Border */}
        <div
          className="pointer-events-none absolute inset-[4px] rounded-[16px] border border-[#C9A86A]/45"
          aria-hidden="true"
        />

        {/* Top-Left Botanical Corner Illustration */}
        <svg
          viewBox="0 0 180 84"
          className="pointer-events-none absolute top-0 left-0 w-24 h-12 sm:w-40 sm:h-20 opacity-85"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M-4 6C26 12 52 16 84 8" stroke="#8F733A" strokeWidth="1" strokeOpacity="0.5" />
          <path d="M8 2C24 22 22 46 10 66" stroke="#8F733A" strokeWidth="1" strokeOpacity="0.45" />
          <ellipse
            cx="26"
            cy="14"
            rx="10"
            ry="4.5"
            transform="rotate(-18 26 14)"
            fill="#D8E3D1"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <ellipse
            cx="48"
            cy="13"
            rx="9"
            ry="4"
            transform="rotate(14 48 13)"
            fill="#D8E3D1"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <ellipse
            cx="70"
            cy="10"
            rx="8"
            ry="3.5"
            transform="rotate(-12 70 10)"
            fill="#E8C9B5"
            stroke="#C9A86A"
            strokeWidth="0.6"
          />
          <ellipse
            cx="16"
            cy="30"
            rx="9"
            ry="4"
            transform="rotate(-58 16 30)"
            fill="#D8E3D1"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <ellipse
            cx="13"
            cy="50"
            rx="8"
            ry="3.5"
            transform="rotate(-76 13 50)"
            fill="#C9D7BE"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <circle cx="38" cy="8" r="3" fill="#FFD9E5" stroke="#C9A86A" strokeWidth="0.5" />
        </svg>

        {/* Top-Right Botanical Corner Illustration */}
        <svg
          viewBox="0 0 180 84"
          className="pointer-events-none absolute top-0 right-0 w-24 h-12 sm:w-40 sm:h-20 opacity-85"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M184 6C154 12 128 16 96 8" stroke="#8F733A" strokeWidth="1" strokeOpacity="0.5" />
          <path d="M172 2C156 22 158 46 170 66" stroke="#8F733A" strokeWidth="1" strokeOpacity="0.45" />
          <ellipse
            cx="154"
            cy="14"
            rx="10"
            ry="4.5"
            transform="rotate(18 154 14)"
            fill="#D8E3D1"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <ellipse
            cx="132"
            cy="13"
            rx="9"
            ry="4"
            transform="rotate(-14 132 13)"
            fill="#D8E3D1"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <ellipse
            cx="110"
            cy="10"
            rx="8"
            ry="3.5"
            transform="rotate(12 110 10)"
            fill="#E8C9B5"
            stroke="#C9A86A"
            strokeWidth="0.6"
          />
          <ellipse
            cx="164"
            cy="30"
            rx="9"
            ry="4"
            transform="rotate(58 164 30)"
            fill="#D8E3D1"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <ellipse
            cx="167"
            cy="50"
            rx="8"
            ry="3.5"
            transform="rotate(76 167 50)"
            fill="#C9D7BE"
            stroke="#6C9D62"
            strokeWidth="0.6"
          />
          <circle cx="142" cy="8" r="3" fill="#FFD9E5" stroke="#C9A86A" strokeWidth="0.5" />
        </svg>

        {/* Main Left-to-Right Content Row */}
        <div className="relative z-10 flex items-center justify-between gap-2 lg:gap-4">
          {/* 1. Circular Burgundy Wax Seal Logo + Brand Identity */}
          <Link
            to="/"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Aesthetic Letters - Home"
            className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] rounded-xl pr-1"
          >
            {/* Deep Burgundy Circular Wax Seal with Gold Ribbon Tails */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 36 18"
                className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-7 sm:w-8 h-3.5 sm:h-4"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path d="M14 0C12 6 8 12 5 16" stroke="#C9A86A" strokeWidth="2" strokeLinecap="round" />
                <path d="M22 0C23 7 25 12 27 16" stroke="#B59150" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div className="wax-seal-rose relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-[#5E1920]/85 ring-2 ring-[#C9A86A]/45 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <div className="absolute inset-[4px] rounded-full border border-[#C9A86A]/50" />
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 relative z-10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M12 19V6" stroke="#E5C281" strokeWidth="1.3" strokeLinecap="round" />
                  <path
                    d="M12 14C9.2 13.5 7.5 11.8 7.5 9.8C9.6 9.8 11.4 11.4 12 14Z"
                    fill="#E5C281"
                    fillOpacity="0.85"
                  />
                  <path
                    d="M12 12C14.8 11.5 16.5 9.8 16.5 7.8C14.4 7.8 12.6 9.4 12 12Z"
                    fill="#E5C281"
                    fillOpacity="0.85"
                  />
                  <path
                    d="M12 8.5C10.5 7.5 10.2 5.8 11.2 4.5C12.5 5.4 12.8 7 12 8.5Z"
                    fill="#E5C281"
                    fillOpacity="0.9"
                  />
                </svg>
              </div>
            </div>

            <div className="hidden sm:block md:hidden lg:block h-8 w-px bg-[#C9A86A]/50" aria-hidden="true" />

            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-script text-[20px] sm:text-[24px] lg:text-[27px] leading-none font-bold text-[#3C3325] tracking-tight transition-colors group-hover:text-[#76242B]">
                  Aesthetic Letters
                </span>
                <svg
                  viewBox="0 0 16 16"
                  className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#C9A86A] shrink-0"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
                </svg>
              </div>
              <span className="hidden sm:block md:hidden lg:block font-headline text-[11px] lg:text-[12px] text-[#3C3325]/80 tracking-wide mt-0.5">
                Heirloom Digital Stationery Studio
              </span>
            </div>
          </Link>

          {/* 2. Desktop / Tablet Navigation Links */}
          <div className="hidden md:flex items-center gap-1 rounded-xl border border-[#C9A86A]/50 bg-[#EFE1C8]/55 px-1.5 py-1 shadow-[inset_0_1px_2px_rgba(73,49,38,0.08)]">
            {NAV_LINKS.map(({ to, label, Icon }, idx) => {
              const isActive = isRouteActive(to);
              const isCreateLink = to === '/create';
              return (
                <React.Fragment key={to}>
                  {idx > 0 && !isActive && !isRouteActive(NAV_LINKS[idx - 1].to) && (
                    <span className="hidden lg:inline-block h-4 w-px bg-[#C9A86A]/45 mx-0.5" aria-hidden="true" />
                  )}
                  <Link
                    to={to}
                    onClick={isCreateLink ? handleCreateNavClick : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative inline-flex items-center gap-1.5 rounded-lg px-2.5 lg:px-3.5 py-1 font-headline text-[14px] lg:text-[15px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45 ${
                      isActive
                        ? 'btn-vintage-primary text-[#FFF8EE] shadow-sm'
                        : 'text-[#3C3325]/90 hover:bg-[#FFFDF8]/75 hover:text-[#7A1C24]'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-[#FFF4E2]' : 'text-[#7A1C24]/75'
                      }`}
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">{label}</span>
                  </Link>
                </React.Fragment>
              );
            })}
          </div>

          {/* 3. Desktop / Tablet User Profile Dropdown, Notifications & Auth Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <>
                <div ref={profileMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen((prev) => !prev);
                      setIsNotificationsOpen(false);
                    }}
                    aria-haspopup="menu"
                    aria-expanded={isProfileMenuOpen}
                    aria-controls="user-profile-dropdown"
                    className="btn-save-parchment inline-flex items-center gap-2 rounded-lg border border-[#B08A5A]/75 pl-1.5 pr-2.5 py-1 text-[#3E2A20] hover:border-[#7A1C24]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
                  >
                    {authUser?.avatarUrl ? (
                      <img
                        src={authUser.avatarUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-7 w-7 rounded-full object-cover border border-[#C9A86A]"
                      />
                    ) : (
                      <span className="h-7 w-7 rounded-full bg-[#2D5A27] text-[#FFFDF8] flex items-center justify-center font-headline text-[12px] font-bold border border-[#C9A86A] ring-1 ring-[#C9A86A]/55 shadow-sm">
                        {userInitials}
                      </span>
                    )}
                    <span className="hidden xl:inline font-headline text-[14px] font-bold text-[#3E2A20] max-w-[140px] truncate">
                      {authUser?.fullName || authUser?.email}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#5A4234]" aria-hidden="true" />
                  </button>

                  {isProfileMenuOpen && (
                    <div
                      id="user-profile-dropdown"
                      role="menu"
                      className="absolute right-0 top-full mt-2 z-50 w-56 rounded-xl border border-[#C9A86A]/85 bg-[#FFFDF8] p-2 shadow-xl"
                    >
                      <div className="px-2.5 py-2 border-b border-[#C9A86A]/35 mb-1">
                        <p className="font-headline text-[14px] font-bold text-[#3E2A20] truncate">
                          {authUser?.fullName || 'Keepsake Writer'}
                        </p>
                        <p className="font-label text-[11px] text-[#5A4234]/80 truncate">
                          {authUser?.email}
                        </p>
                      </div>
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-label text-[12px] font-semibold text-[#3E2A20] hover:bg-[#F5E9D5]"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#7A1C24]" aria-hidden="true" />
                        <span>My Letters</span>
                      </Link>
                      <Link
                        to="/create?new=1"
                        role="menuitem"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-label text-[12px] font-semibold text-[#3E2A20] hover:bg-[#F5E9D5]"
                      >
                        <PenLine className="h-3.5 w-3.5 text-[#2D5A27]" aria-hidden="true" />
                        <span>Compose New Letter</span>
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          void signOut();
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 font-label text-[12px] font-semibold text-[#7A1C24] hover:bg-[#FDECEF] text-left"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sign out of Keepsake Box</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Sign Out"
                  title="Sign Out"
                  className="btn-save-parchment inline-flex items-center gap-1.5 rounded-lg border border-[#C9A86A] px-2.5 lg:px-3 py-1.5 font-headline text-[13px] lg:text-[14px] font-medium text-[#3C3325] transition-colors hover:bg-[#F5E9D5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#76242B]" strokeWidth={1.85} aria-hidden="true" />
                  <span className="hidden lg:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                aria-current={isRouteActive('/login') ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 lg:px-4 py-1.5 font-headline text-[14px] lg:text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45 ${
                  isRouteActive('/login')
                    ? 'bg-[#76242B] border-[#5E1920] text-[#FFF4E2] shadow-sm'
                    : 'btn-save-parchment border-[#C9A86A] text-[#3C3325] hover:bg-[#F5E9D5]'
                }`}
              >
                <LogIn
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isRouteActive('/login') ? 'text-[#FFF4E2]' : 'text-[#3C3325]/80'
                  }`}
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <span>Sign In</span>
              </Link>
            )}

            {/* Notifications Bell */}
            <div ref={notificationsRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={isNotificationsOpen}
                onClick={() => {
                  setIsNotificationsOpen((prev) => !prev);
                  setIsProfileMenuOpen(false);
                }}
                className="btn-save-parchment relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A86A]/75 text-[#493126] hover:bg-[#EFE0C2] hover:text-[#7A1C24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              >
                <Bell className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#7A1C24] ring-1 ring-[#FFFDF8]"
                />
              </button>

              {isNotificationsOpen && (
                <div
                  role="region"
                  aria-label="Studio notifications"
                  className="absolute right-0 top-full mt-2 z-50 w-72 rounded-xl border border-[#C9A86A]/85 bg-[#FFFDF8] p-3.5 shadow-xl"
                >
                  <div className="flex items-center gap-2 pb-2 border-b border-[#C9A86A]/35">
                    <Sparkles className="h-4 w-4 text-[#C9A86A]" aria-hidden="true" />
                    <p className="font-headline text-[15px] font-bold text-[#7A1C24]">
                      Studio Notes
                    </p>
                  </div>
                  <p className="mt-2.5 font-label text-[12px] leading-relaxed text-[#493126]/85">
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
                      className="mt-3 w-full rounded-full bg-[#2D5A27] px-3 py-1.5 font-label text-[12px] font-semibold text-white hover:bg-[#244B1F]"
                    >
                      Sign In with Google
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A86A]/75 bg-[#FFFDF4]/90 text-[#3C3325] hover:bg-[#EFE0C2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-primary-nav"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              id="mobile-primary-nav"
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
              className="md:hidden absolute left-0 right-0 top-full mt-2.5 z-40 max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-[18px] border-[1.5px] border-[#C9A86A] navbar-parchment p-3 shadow-xl"
            >
              <div
                className="pointer-events-none absolute inset-[4px] rounded-[14px] border border-[#C9A86A]/40"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col gap-1.5">
                {NAV_LINKS.map(({ to, label, Icon }) => {
                  const isActive = isRouteActive(to);
                  return (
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
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-4 py-2.5 text-left font-headline text-[16px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#76242B] text-[#FFF4E2] shadow-sm'
                          : 'text-[#3C3325]/90 hover:bg-[#EFE0C2]/65'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}

                <div className="my-1 h-px bg-[#C9A86A]/40" aria-hidden="true" />

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      void signOut();
                    }}
                    className="w-full min-h-[44px] flex items-center gap-3 rounded-xl px-4 py-2.5 text-left font-headline text-[16px] font-medium text-[#76242B] hover:bg-[#EFE0C2]/60 transition-colors"
                  >
                    <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                    <span className="truncate">Sign Out ({authUser?.fullName || authUser?.email})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/login');
                      setIsMenuOpen(false);
                    }}
                    aria-current={isRouteActive('/login') ? 'page' : undefined}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-[#76242B] border border-[#5E1920] px-4 py-2.5 font-headline text-[16px] font-medium text-[#FFF4E2] shadow-sm"
                  >
                    <LogIn className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
});

Header.displayName = 'Header';
export default Header;
