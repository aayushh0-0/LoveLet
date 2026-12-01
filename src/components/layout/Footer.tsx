import * as React from 'react';

const Footer = React.memo(() => {
  return (
    <footer className="mt-auto py-12 border-t border-forest-100 bg-butter-50">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="text-forest-400 text-sm">
          Aesthetic Digital Letters &amp; Memories — Romantic, whimsical, vintage stationery
        </p>
        <p className="text-forest-500 text-xs mt-2">
          Designed with coquette &amp; scrapbook aesthetics. Mobile-first experience.
        </p>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
export default Footer;
