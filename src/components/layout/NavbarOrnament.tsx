import * as React from 'react';

const NavbarOrnament: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      viewBox="0 0 120 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ color: 'var(--al-antique-gold-500)' }}
    >
      {/* Left Line */}
      <line x1="6" y1="8" x2="48" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Right Line */}
      <line x1="72" y1="8" x2="114" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Circular gold accents */}
      <circle cx="54" cy="8" r="1.8" fill="currentColor" />
      <circle cx="66" cy="8" r="1.8" fill="currentColor" />
      {/* Central four-point sparkle */}
      <path
        d="M 60 1 Q 63 4 60 8 Q 57 4 60 1 Z"
        fill="currentColor"
      />
      {/* Tiny decorative diamond */}
      <path d="M 58 4 Q 60 5 58 6 Q 56 5 58 4 Z" fill="currentColor" opacity="0.7" />
    </svg>
  );
};

export default NavbarOrnament;
