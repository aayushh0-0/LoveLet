import { motion } from 'framer-motion';
import * as React from 'react';
import type { PendingAuthIntent } from '../../stores/auth';
import { useReducedMotion } from '../../hooks/useMedia';
import GoogleSignInButton from './GoogleSignInButton';
import LocalDraftLink from './LocalDraftLink';

interface SignInLetterContentProps {
  isConfigured: boolean;
  error: string | null;
  variant?: 'full' | 'compact';
  headingId?: string;
  subtitle?: string | null;
  pendingIntent?: PendingAuthIntent;
  onLocalDraftClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const DEFAULT_SUPPORTING_TEXT =
  'Use Google Sign-In to save drafts to the cloud, open your letter dashboard, and publish shareable letters.';

/**
 * Vintage editorial content inside the lace-edged sign-in letter with
 * staggered opacity and translate choreography.
 */
const SignInLetterContent: React.FC<SignInLetterContentProps> = ({
  isConfigured,
  error,
  variant = 'full',
  headingId,
  subtitle,
  pendingIntent,
  onLocalDraftClick,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isCompact = variant === 'compact';

  const itemMotion = (delay: number, y = 10) =>
    prefersReducedMotion
      ? { initial: false as const, animate: { opacity: 1, y: 0 }, transition: { duration: 0.01 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: isCompact ? 0.38 : 0.48, delay: isCompact ? delay * 0.65 : delay, ease: EASE_OUT },
        };

  return (
    <div className="relative z-10 w-full flex flex-col items-center">
      {/* Letter Header Eyebrow & Vintage Burgundy Rose */}
      <motion.div {...itemMotion(0.42, 8)} className="w-full flex flex-col items-center">
        <div className="flex items-center justify-center gap-3 w-full max-w-[270px] mb-2">
          <span className="h-px flex-1 bg-[#C9A86A]/80" aria-hidden="true" />
          <span className="font-label text-[10px] sm:text-[10.5px] font-bold tracking-[0.26em] text-[#3C3325]/90 uppercase whitespace-nowrap">
            Aesthetic Letters
          </span>
          <span className="h-px flex-1 bg-[#C9A86A]/80" aria-hidden="true" />
        </div>

        {/* Vintage Burgundy Rose with Botanical Leaves */}
        <div
          className={`${
            isCompact ? 'w-24 h-16 sm:w-28 sm:h-[74px]' : 'w-32 h-20 sm:w-36 sm:h-24'
          } mb-1 flex items-center justify-center`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 180 112" className="w-full h-full overflow-visible" fill="none">
            <path d="M90 66C90 82 88 96 86 108" stroke="#4D5C3B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M88 86C72 80 56 83 45 92C58 95 75 93 88 86Z" fill="#6D7D58" stroke="#4D5C3B" strokeWidth="1" />
            <path d="M89 79C106 72 123 76 135 86C121 90 103 87 89 79Z" fill="#7C8D64" stroke="#4D5C3B" strokeWidth="1" />
            <path d="M68 62C46 58 29 44 24 28C41 33 58 46 68 62Z" fill="#7D8E66" stroke="#4D5C3B" strokeWidth="1" />
            <path d="M112 62C134 58 151 44 156 28C139 33 122 46 112 62Z" fill="#697954" stroke="#4D5C3B" strokeWidth="1" />
            <path d="M46 47L62 57M134 47L118 57" stroke="#53633F" strokeWidth="0.8" strokeOpacity="0.65" />

            <path d="M46 64C36 62 32 54 37 47C45 48 51 55 46 64Z" fill="#8C2932" stroke="#5A141B" strokeWidth="0.9" />
            <path d="M134 64C144 62 148 54 143 47C135 48 129 55 134 64Z" fill="#8C2932" stroke="#5A141B" strokeWidth="0.9" />

            <path d="M90 14C73 14 58 27 59 44C60 58 72 70 90 71C108 70 120 58 121 44C122 27 107 14 90 14Z" fill="#7E2129" stroke="#541218" strokeWidth="1.1" />
            <path d="M62 42C54 28 65 15 79 18C74 26 70 36 72 48C67 47 64 45 62 42Z" fill="#9A313B" stroke="#5C151C" strokeWidth="0.9" />
            <path d="M118 42C126 28 115 15 101 18C106 26 110 36 108 48C113 47 116 45 118 42Z" fill="#8F2A34" stroke="#5C151C" strokeWidth="0.9" />
            <path d="M67 57C73 68 85 74 97 71C107 69 114 61 115 52C104 60 80 61 67 57Z" fill="#64161E" />

            <path d="M90 21C78 21 69 30 70 41C71 52 80 60 90 60C100 60 109 52 110 41C111 30 102 21 90 21Z" fill="#9E333D" stroke="#62171F" strokeWidth="0.9" />
            <path d="M75 34C78 24 91 21 101 27C96 31 86 35 75 34Z" fill="#BA505A" fillOpacity="0.65" />

            <path d="M90 28C83 28 78 33 78 40C78 46 83 51 90 51C97 51 102 46 102 40C102 33 97 28 90 28Z" fill="#781E27" stroke="#4F0F16" strokeWidth="0.9" />
            <path d="M84 37C86 32 93 31 96 36C97 41 92 45 87 44C84 43 83 40 84 37Z" fill="#A93C46" stroke="#5C141B" strokeWidth="0.8" />
            <path d="M88 38C90 36 93 37 93 39C92 41 89 41 88 38Z" fill="#E3B98E" fillOpacity="0.7" />
          </svg>
        </div>
      </motion.div>

      {/* Calligraphic Heading */}
      <motion.h1
        id={headingId}
        {...itemMotion(0.52, 12)}
        className={`font-headline italic leading-[1.08] font-semibold text-[#76242B] text-balance ${
          isCompact
            ? 'text-[26px] sm:text-[32px] mb-2.5'
            : 'text-[32px] sm:text-[40px] md:text-[42px] mb-3'
        }`}
      >
        Sign In to Your{' '}
        <br />
        Keepsake Box
      </motion.h1>

      {/* Delicate Ornamental Divider & Supporting Text */}
      <motion.div {...itemMotion(0.62, 10)} className="w-full flex flex-col items-center">
        <div
          className={`flex items-center justify-center gap-2.5 ${
            isCompact ? 'w-36 sm:w-40 mb-2.5' : 'w-44 sm:w-48 mb-3.5'
          }`}
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-[#C9A86A]/80" />
          <span className="text-[#76242B] text-[12px]">✦</span>
          <span className="h-px flex-1 bg-[#C9A86A]/80" />
        </div>

        <p
          className={`font-lora leading-[1.52] text-[#3C3325] ${
            isCompact
              ? 'text-[13.5px] sm:text-[14.5px] max-w-[310px] mb-4'
              : 'text-[15px] sm:text-[16px] max-w-[360px] mb-5 sm:mb-6'
          }`}
        >
          {subtitle?.trim() || DEFAULT_SUPPORTING_TEXT}
        </p>
      </motion.div>

      {/* CTA, Auth Status/Error & Local Draft Link */}
      <motion.div {...itemMotion(0.72, 10)} className="w-full flex flex-col items-center">
        {!isConfigured && (
          <div
            role="status"
            className="mb-3.5 w-full max-w-[320px] rounded-md border border-[#C9A86A]/65 bg-[#F5E9D5]/85 px-3 py-2 text-left font-label text-[11.5px] leading-snug text-[#3C3325]"
          >
            Supabase credentials are not configured in this environment yet. You can still compose and
            preview letters locally without signing in.
          </div>
        )}

        <GoogleSignInButton intent={pendingIntent} />

        {error && (
          <div
            role="alert"
            className="mt-3 w-full max-w-[318px] rounded-md border border-[#76242B]/40 bg-[#76242B]/10 px-3.5 py-2 font-label text-[12.5px] leading-snug text-[#76242B]"
          >
            {error}
          </div>
        )}

        <LocalDraftLink
          onClick={onLocalDraftClick}
          className={isCompact ? 'mt-3 text-[12.5px] sm:text-[13px]' : ''}
        />
      </motion.div>
    </div>
  );
};

export default SignInLetterContent;
