import * as React from 'react';
import { useUIStore } from '../../stores/ui';

const Footer = React.memo(() => {
  const isReducedMotion = useUIStore((state) => state.isReducedMotion);
  const setReducedMotion = useUIStore((state) => state.setReducedMotion);

  return (
    <footer className="mt-auto py-12 border-t border-al-border bg-al-cream-light">
      <div className="max-w-7xl mx-auto px-6 text-center space-y-2">
        <p className="text-al-forest text-sm font-body">
          Aesthetic Digital Letters &amp; Memories — Romantic, whimsical, vintage stationery
        </p>
        <p className="text-al-muted text-xs">
          Designed with coquette &amp; scrapbook aesthetics. Mobile-first experience.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setReducedMotion(!isReducedMotion)}
            aria-pressed={isReducedMotion}
            className="text-xs font-body text-al-muted hover:text-al-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold rounded px-2 py-1"
          >
            {isReducedMotion ? 'Reduced motion: On' : 'Reduced motion: Off'}
          </button>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
export default Footer;
