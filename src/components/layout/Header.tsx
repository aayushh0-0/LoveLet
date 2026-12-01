import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as React from 'react';
import CherryBlossomLeft from './CherryBlossomLeft';
import CherryBlossomRight from './CherryBlossomRight';
import NavbarOrnament from './NavbarOrnament';

const Header = React.memo(() => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navLinks = [
    { to: '/', label: 'Home', active: true },
    { to: '/gallery', label: 'Gallery', active: false },
    { to: '/create', label: 'Create', active: false },
  ];

  return (
    <nav className="relative z-10 w-[96vw] max-w-[1800px] mx-auto h-[92px]">
      {/* Parchment stationery header plaque — fills the navbar */}
      <div className="relative h-full w-full rounded-[20px] border border-al-antique-gold/50 bg-al-cream-light shadow-al px-[24px] py-2">
          {/* Left Cherry Blossom - extreme left corner */}
          <div className="absolute top-[-8px] left-[-12px] w-[100px] h-[70px] pointer-events-none z-10 md:w-[110px] md:h-[75px]">
            <CherryBlossomLeft className="w-full h-full" />
          </div>

          {/* Right Cherry Blossom - extreme right corner */}
          <div className="absolute top-[-8px] right-[-12px] w-[100px] h-[70px] pointer-events-none z-10 md:w-[110px] md:h-[75px]">
            <CherryBlossomRight className="w-full h-full" />
          </div>

          {/* Live navigation content - highest layer */}
          <div className="relative z-20 flex items-center justify-between gap-6 px-4 md:px-8 py-2 md:py-3">
            {/* Brand: outlined envelope icon + Aesthetic Letters */}
            <Link
              to="/"
              className="flex items-center gap-3 whitespace-nowrap text-al-forest-700 font-display font-semibold text-[26px] md:text-[28px] tracking-[-0.02em] transition-colors hover:text-al-hot-pink"
              onClick={() => setIsMenuOpen(false)}
              aria-label="Aesthetic Letters - Home"
            >
              <svg
                viewBox="0 0 40 32"
                className="w-7 md:w-8 h-auto"
                aria-hidden="true"
              >
                <path
                  d="M 4 8 L 20 14 L 36 8 L 20 22 Z"
                  fill="none"
                  stroke="var(--al-antique-gold-500)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M 20 14 L 20 22" stroke="var(--al-antique-gold-500)" strokeWidth="1.8" strokeLinecap="round" />
                <rect
                  x="7"
                  y="13"
                  width="26"
                  height="12"
                  fill="none"
                  stroke="var(--al-antique-gold-500)"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                  rx="1.5"
                />
                <path
                  d="M 7 13 L 7 25 M 33 13 L 33 25"
                  stroke="var(--al-antique-gold-500)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-display font-semibold text-[26px] md:text-[28px] tracking-[-0.02em]">
                Aesthetic Letters
              </span>
            </Link>

            {/* Central Ornament - hidden on mobile */}
            <div className="hidden md:flex items-center gap-1">
              <NavbarOrnament className="w-auto h-5" />
            </div>

            {/* Navigation links */}
            <div className="hidden md:flex items-center gap-9 font-display">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`px-3 py-1.5 rounded-full transition-colors duration-200 ${
                      isActive
                        ? 'bg-al-forest-700 text-white border border-al-antique-gold shadow-sm font-semibold text-[17px] md:text-[18px]'
                        : 'text-al-forest-700 hover:text-al-hot-pink hover:bg-al-cream-light font-semibold text-[17px] md:text-[18px]'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2.5 rounded-full text-al-forest-700 hover:bg-al-cream-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold focus-visible:ring-offset-2"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
            >
              <motion.svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{ rotate: isMenuOpen ? 90 : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </motion.svg>
            </button>
          </div>
        </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden absolute z-20 w-full mt-4 rounded-[22px] border border-al-antique-gold/50 bg-al-cream-light shadow-xl outline-1 outline-al-antique-gold/30 outline-offset-[-2px]"
          >
            <div className="px-6 py-4 space-y-3">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <button
                    key={link.to}
                    onClick={() => {
                      navigate(link.to);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full text-left px-5 py-3 rounded-xl text-sm font-medium font-display transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold ${
                      isActive ? 'bg-al-forest-700 text-white' : 'text-al-forest-700 hover:bg-al-cream-light hover:text-al-hot-pink'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </nav>
  );
});

Header.displayName = 'Header';
export default Header;
