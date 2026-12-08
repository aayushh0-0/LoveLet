import { motion } from 'framer-motion';
import { PenLine } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../../hooks/useMedia';

/**
 * Empty archive illustration: an open miniature vintage envelope with a blank
 * cream letter gently floating upward.
 */
const EmptyArchiveEnvelope: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.48 }}
      className="rounded-2xl border border-dashed border-[#C9A86A]/75 bg-[#FBF2E1]/65 px-6 py-12 text-center flex flex-col items-center"
    >
      {/* Open Envelope Illustration */}
      <div className="relative w-52 pt-4 mb-6" aria-hidden="true">
        {/* Open top triangle flap behind blank letter */}
        <svg viewBox="0 0 220 56" className="w-full h-12 -mb-2" preserveAspectRatio="none">
          <polygon
            points="10,56 110,6 210,56"
            fill="#5E161E"
            stroke="#C9A86A"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        </svg>

        {/* Gently Floating Blank Cream Sheet */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative z-10 mx-auto w-[80%] rounded-t-[6px] border border-[#C9A86A]/75 bg-[#FDF7E8] px-4 pt-5 pb-10 shadow-sm"
        >
          <div className="h-px w-16 bg-[#C9A86A]/55 mx-auto mb-2.5" />
          <div className="h-1.5 w-24 bg-[#C9A86A]/25 rounded-full mx-auto mb-1.5" />
          <div className="h-1.5 w-20 bg-[#C9A86A]/20 rounded-full mx-auto" />
        </motion.div>

        {/* Front Burgundy Envelope Pocket */}
        <div className="relative z-20 -mt-8 w-full h-24 drop-shadow-[0_10px_18px_rgba(48,24,18,0.2)]">
          <svg viewBox="0 0 220 96" className="w-full h-full" preserveAspectRatio="none">
            <rect x="0" y="10" width="220" height="86" rx="4" fill="#76242B" />
            <polygon points="0,10 110,58 0,96" fill="#6A1C23" stroke="#C9A86A" strokeOpacity="0.28" strokeWidth="0.8" />
            <polygon points="220,10 110,58 220,96" fill="#5F171E" stroke="#C9A86A" strokeOpacity="0.28" strokeWidth="0.8" />
            <polygon points="0,96 110,42 220,96" fill="#7F2830" stroke="#C9A86A" strokeOpacity="0.35" strokeWidth="0.9" />
          </svg>
          <div className="wax-seal-badge absolute left-1/2 top-[42px] -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full border-2 border-[#4A1018]/70 bg-[#7E242C] flex items-center justify-center">
            <span className="text-[#E7C98A] text-xs">✦</span>
          </div>
        </div>
      </div>

      <h3 className="font-headline italic text-[28px] sm:text-[32px] font-semibold text-[#3C3325] leading-snug">
        Your story starts with a letter.
      </h3>
      <p className="font-lora text-[14.5px] sm:text-[15.5px] text-[#3C3325]/80 max-w-md mt-2 mb-6">
        Create something meaningful and keep it here forever.
      </p>

      <Link
        to="/create?new=1"
        className="btn-forest-primary rounded-full px-6 py-2.5 inline-flex items-center gap-2 font-label text-[13.5px] font-semibold"
      >
        <PenLine className="h-4 w-4" aria-hidden="true" />
        <span>Create Your First Letter</span>
      </Link>
    </motion.div>
  );
};

export default EmptyArchiveEnvelope;
