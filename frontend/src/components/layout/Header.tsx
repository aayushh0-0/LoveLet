import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Home as HomeIcon,
  Layers,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PenLine,
  X,
  type LucideIcon,
} from 'lucide-react';
import * as React from 'react';
import { useAuthStore } from '../../stores/auth';
import { useReducedMotion } from '../../hooks/useMedia';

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

  const authStatus = useAuthStore((state) => state.status);
  const authUser = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const isAuthenticated = authStatus === 'authenticated';

  React.useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const isRouteActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="relative z-30 w-full px-3 sm:px-6 pt-3 pb-2.5 bg-transparent">
      <nav
        aria-label="Aesthetic Letters primary navigation"
        className="navbar-parchment relative mx-auto w-full max-w-[1440px] rounded-[20px] border-[1.5px] border-[#C9A86A] px-3 sm:px-5 lg:px-6 py-2.5 sm:py-3 overflow-visible"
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
          <div className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {NAV_LINKS.map(({ to, label, Icon }, idx) => {
              const isActive = isRouteActive(to);
              return (
                <React.Fragment key={to}>
                  {idx > 0 && (
                    <span className="hidden lg:inline-block h-4 w-px bg-[#C9A86A]/40 mx-0.5" aria-hidden="true" />
                  )}
                  <Link
                    to={to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-2.5 lg:px-4 py-1.5 font-headline text-[14px] lg:text-[15px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45 ${
                      isActive
                        ? 'bg-[#76242B] border border-[#5E1920] text-[#FFF4E2] shadow-sm hover:bg-[#8B2528]'
                        : 'border border-transparent text-[#3C3325]/90 hover:bg-[#EFE0C2]/75 hover:text-[#76242B] after:content-[""] after:absolute after:left-3.5 after:right-3.5 after:bottom-1 after:h-[1px] after:bg-[#C9A86A] after:scale-x-0 hover:after:scale-x-100 after:origin-center after:transition-transform after:duration-200'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-[#FFF4E2]' : 'text-[#3C3325]/75'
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

          {/* 3. Desktop / Tablet Auth Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <div className="hidden lg:block h-7 w-px bg-[#C9A86A]/45 shrink-0" aria-hidden="true" />

            {isAuthenticated ? (
              <>
                <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#D8E3D1] border border-[#2D5A27]/15 px-3 py-1 font-label text-[12px] font-semibold text-[#2D5A27] max-w-[150px]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate">{authUser?.fullName || authUser?.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="btn-save-parchment inline-flex items-center gap-1.5 rounded-full border border-[#C9A86A] px-3 lg:px-3.5 py-1.5 font-headline text-[14px] lg:text-[15px] font-medium text-[#3C3325] transition-colors hover:bg-[#F5E9D5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#76242B]" strokeWidth={1.85} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                aria-current={isRouteActive('/login') ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 lg:px-4 py-1.5 font-headline text-[14px] lg:text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45 ${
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
