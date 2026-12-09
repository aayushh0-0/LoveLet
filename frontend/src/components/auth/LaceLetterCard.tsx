import { motion } from 'framer-motion';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';

interface LaceLetterCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'full' | 'compact';
}

/**
 * Victorian lace-bordered cream stationery sheet emerging upwards from the
 * burgundy envelope with layered transforms and subtle 3D perspective.
 */
const LaceLetterCard: React.FC<LaceLetterCardProps> = ({
  children,
  className = '',
  variant = 'full',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const patternId = React.useId().replace(/:/g, '-');
  const topScallopId = `${patternId}-top`;
  const sideScallopId = `${patternId}-side`;
  const isCompact = variant === 'compact';

  return (
    <motion.article
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: isCompact ? 42 : 66, scale: 0.97, rotateX: 6 }
      }
      animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : isCompact ? 0.56 : 0.72,
        delay: prefersReducedMotion ? 0 : isCompact ? 0.16 : 0.24,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ transformOrigin: 'bottom center' }}
      className={`relative z-10 ${
        isCompact
          ? 'w-[92%] sm:w-[86%] max-w-[440px] pt-3.5 sm:pt-5 px-3 sm:px-6 pb-1'
          : 'w-[92%] sm:w-[84%] max-w-[590px] pt-5 sm:pt-8 px-4 sm:px-10 md:px-12 pb-2'
      } ${className}`.trim()}
    >
      {/* Victorian Scalloped Lace Frame (top, left, right edges) */}
      <div
        className="pointer-events-none absolute -top-2 sm:-top-3 -left-2 sm:-left-5 -right-2 sm:-right-5 bottom-0 drop-shadow-[0_8px_18px_rgba(60,36,24,0.14)]"
        aria-hidden="true"
      >
        {/* Solid cream lace backing */}
        <div className="absolute inset-x-3 sm:inset-x-4 top-3 sm:top-4 bottom-0 bg-[#FCF4E4] border border-[#E6D3B3]/70 rounded-t-[2px]" />

        {/* Top scalloped lace edge */}
        <svg className="absolute top-0 inset-x-3 sm:inset-x-4 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] h-5" preserveAspectRatio="none">
          <defs>
            <pattern id={topScallopId} width="24" height="20" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="14" r="11" fill="#FCF4E4" stroke="#DEC9A4" strokeWidth="0.9" />
              <circle cx="12" cy="11" r="2.2" fill="#F3E4CB" stroke="#D8BE95" strokeWidth="0.5" />
              <circle cx="5.5" cy="14.5" r="1.2" fill="#F3E4CB" />
              <circle cx="18.5" cy="14.5" r="1.2" fill="#F3E4CB" />
            </pattern>
          </defs>
          <rect width="100%" height="20" fill={`url(#${topScallopId})`} />
        </svg>

        {/* Left scalloped lace edge */}
        <svg className="hidden sm:block absolute left-0 top-3 bottom-0 w-5 h-[calc(100%-0.75rem)]" preserveAspectRatio="none">
          <defs>
            <pattern id={`${sideScallopId}-l`} width="20" height="24" patternUnits="userSpaceOnUse">
              <circle cx="14" cy="12" r="11" fill="#FCF4E4" stroke="#DEC9A4" strokeWidth="0.9" />
              <circle cx="11" cy="12" r="2.2" fill="#F3E4CB" stroke="#D8BE95" strokeWidth="0.5" />
              <circle cx="14.5" cy="5.5" r="1.2" fill="#F3E4CB" />
              <circle cx="14.5" cy="18.5" r="1.2" fill="#F3E4CB" />
            </pattern>
          </defs>
          <rect width="20" height="100%" fill={`url(#${sideScallopId}-l)`} />
        </svg>

        {/* Right scalloped lace edge */}
        <svg className="hidden sm:block absolute right-0 top-3 bottom-0 w-5 h-[calc(100%-0.75rem)]" preserveAspectRatio="none">
          <defs>
            <pattern id={`${sideScallopId}-r`} width="20" height="24" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="12" r="11" fill="#FCF4E4" stroke="#DEC9A4" strokeWidth="0.9" />
              <circle cx="9" cy="12" r="2.2" fill="#F3E4CB" stroke="#D8BE95" strokeWidth="0.5" />
              <circle cx="5.5" cy="5.5" r="1.2" fill="#F3E4CB" />
              <circle cx="5.5" cy="18.5" r="1.2" fill="#F3E4CB" />
            </pattern>
          </defs>
          <rect width="20" height="100%" fill={`url(#${sideScallopId}-r)`} />
        </svg>

        {/* Delicate inner lace eyelet frame */}
        <div className="absolute inset-x-4 sm:inset-x-6 top-4 sm:top-5 bottom-2 border border-dotted border-[#C9A86A]/70" />
      </div>

      {/* Crisp Warm Ivory Stationery Sheet Inside Lace Border */}
      <div
        className={`relative bg-[#FBF2E1]/95 border border-[#C9A86A]/85 text-center flex flex-col items-center shadow-[0_10px_28px_rgba(60,36,24,0.16)] ${
          isCompact
            ? 'px-4 sm:px-6 pt-5 pb-14 sm:pb-16'
            : 'px-5 sm:px-8 pt-6 sm:pt-7 pb-20 sm:pb-24'
        }`}
      >
        {/* Inner Antique-Gold Hairline Border */}
        <div
          className="pointer-events-none absolute inset-[5px] border border-[#C9A86A]/45"
          aria-hidden="true"
        />

        {/* Ornamental Corner Filigree (Top Left & Top Right) */}
        <svg
          className="pointer-events-none absolute top-2 left-2 w-7 h-7 sm:w-8 sm:h-8 text-[#C9A86A]"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 22V6C2 3.5 3.5 2 6 2H22M6 15C6 9.5 9.5 6 15 6M2 10C5 10 10 5 10 2"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" />
        </svg>
        <svg
          className="pointer-events-none absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 text-[#C9A86A] -scale-x-100"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 22V6C2 3.5 3.5 2 6 2H22M6 15C6 9.5 9.5 6 15 6M2 10C5 10 10 5 10 2"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" />
        </svg>

        {children}
      </div>
    </motion.article>
  );
};

export default LaceLetterCard;
