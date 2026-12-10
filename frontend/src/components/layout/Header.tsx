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

const LOVELET_LOGO_SRC = '/assets/brand/lovelet-logo.png';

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
  const isHomeRoute = location.pathname === '/';

  return (
    <header
      className={`relative z-30 w-full px-3 sm:px-6 pt-3 sm:pt-4 pb-2.5 sm:pb-3.5 ${
        isHomeRoute ? 'bg-[#F7E8CF]' : 'bg-transparent'
      }`}
    >
      <nav
        aria-label="LoveLet primary navigation"
        className={`relative mx-auto w-full max-w-[1440px] rounded-[18px] sm:rounded-[20px] px-4 sm:px-7 lg:px-9 py-1.5 overflow-visible transition-colors ${
          isHomeRoute
            ? 'border border-[#C9A86A]/45 bg-[#F7E8CF]/80 shadow-[inset_0_1px_0_rgba(255,252,242,0.75)]'
            : 'lovelet-parchment-surface lovelet-letterhead-frame border border-[#B89458]/80'
        }`}
      >
        {/* Fine Antique & Champagne Gold Hairline Border */}
        <div
          className={`pointer-events-none absolute inset-[3px] rounded-[15px] sm:rounded-[17px] border ${
            isHomeRoute ? 'border-[#D6BD8A]/55' : 'border-[#D6BD8A]/85'
          }`}
          aria-hidden="true"
        />

        {/* Delicate Botanical Corner Sprig (Left Edge) */}
        <svg
          viewBox="0 0 140 240"
          className="pointer-events-none hidden sm:block absolute -left-4 top-1/2 -translate-y-1/2 h-[66px] w-[36px] lg:h-[74px] lg:w-[40px] z-20 opacity-85"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M18 232C26 196 34 162 42 126C48 96 58 68 74 44" stroke="#A67C52" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.75" />
          <path d="M40 132C28 118 20 106 16 92" stroke="#A67C52" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.7" />
          <circle cx="16" cy="146" r="13" fill="#B94B4E" fillOpacity="0.82" stroke="#642C32" strokeWidth="0.85" strokeOpacity="0.7" />
          <path d="M10 142C14 138 20 139 23 144" stroke="#642C32" strokeWidth="0.75" strokeOpacity="0.5" />
          <path d="M48 116C44 96 52 78 66 68C68 88 60 106 48 116Z" fill="#BCCBA9" fillOpacity="0.86" stroke="#6E7C5B" strokeWidth="0.85" strokeOpacity="0.8" />
          <path d="M48 116L61 78" stroke="#6E7C5B" strokeWidth="0.65" strokeOpacity="0.6" />
          <path d="M62 84C64 66 74 52 90 44C88 62 78 76 62 84Z" fill="#C7D5B6" fillOpacity="0.88" stroke="#6E7C5B" strokeWidth="0.85" strokeOpacity="0.8" />
          <path d="M62 84L82 52" stroke="#6E7C5B" strokeWidth="0.65" strokeOpacity="0.6" />
          <path d="M36 188C28 176 26 162 34 152C42 164 42 178 36 188Z" fill="#BCCBA9" fillOpacity="0.82" stroke="#6E7C5B" strokeWidth="0.8" strokeOpacity="0.75" />
        </svg>

        {/* Subtle Champagne-Gold Ornamental Corner Flourishes (Top & Bottom Right) */}
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none hidden sm:block absolute top-1 right-2 h-5 w-5 opacity-70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M52 10C40 10 30 10 20 10" stroke="#B89458" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M52 10C52 20 52 30 52 42" stroke="#B89458" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="48" cy="14" r="1.75" fill="#D6BD8A" stroke="#B89458" strokeWidth="0.6" />
        </svg>

        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none hidden sm:block absolute bottom-1 right-2 h-5 w-5 opacity-70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M52 54C40 54 30 54 20 54" stroke="#B89458" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M52 54C52 44 52 34 52 22" stroke="#B89458" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="48" cy="50" r="1.75" fill="#D6BD8A" stroke="#B89458" strokeWidth="0.6" />
        </svg>

        {/* Single-Row Compact Composition: Overlapping Oversized Brand Logo Left | Centered Navigation | Account Controls Right */}
        <div className="relative z-10 flex items-center justify-between md:grid md:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,1fr)] gap-3 lg:gap-5">
          {/* 1. LEFT — Compact Container Holding Elevated Overlapping LoveLet Logo + Tagline */}
          <div className="md:justify-self-start flex items-center shrink-0 min-w-0">
            <Link
              to="/"
              onClick={() => setIsMenuOpen(false)}
              aria-label="LoveLet - Home"
              className="relative z-30 flex items-center gap-3 lg:gap-4 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] rounded-xl pr-1"
            >
              <img
                src={LOVELET_LOGO_SRC}
                alt="LoveLet"
                className="relative z-30 h-[62px] sm:h-[76px] md:h-[82px] lg:h-[94px] w-auto max-w-none object-contain select-none -my-3 sm:-my-4 lg:-my-5 drop-shadow-[0_4px_10px_rgba(100,44,50,0.12)] transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />

              {/* Vertical Antique-Gold Hairline Divider */}
              <span
                className="hidden xl:inline-block h-7 w-px bg-gradient-to-b from-transparent via-[#B89458]/80 to-transparent shrink-0"
                aria-hidden="true"
              />

              {/* Serif Tagline Beside Oversized Logo */}
              <span className="hidden xl:inline-flex items-center gap-1.5 shrink-0">
                <span className="font-cormorant italic font-medium text-[18px] 2xl:text-[21px] leading-tight text-[#642C32] tracking-[0.015em] whitespace-nowrap">
                  A little love, in every letter.
                </span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 text-[#B89458] shrink-0 opacity-95"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                </svg>
              </span>
            </Link>
          </div>

          {/* 2. CENTER — Navigation Links */}
          <div className="hidden md:flex md:justify-self-center items-center gap-1 rounded-xl border border-[#C9A86A]/55 bg-[#EFE1C8]/55 px-1.5 py-1 shadow-[inset_0_1px_2px_rgba(73,49,38,0.08)]">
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

          {/* 3. RIGHT — Desktop Account Controls */}
          {/* Desktop / Tablet Account Controls */}
          <div className="hidden md:flex md:justify-self-end items-center gap-2 shrink-0">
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

          {/* Mobile Menu Toggle Button (Right) */}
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
                <div className="flex items-center justify-center gap-1.5 pb-1.5 mb-1 border-b border-[#B89458]/35">
                  <span className="font-cormorant italic font-medium text-[16px] text-[#642C32]">
                    A little love, in every letter.
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3 w-3 text-[#B89458] shrink-0"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                  </svg>
                </div>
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
