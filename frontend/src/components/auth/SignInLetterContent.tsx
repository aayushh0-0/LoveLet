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
            LoveLet
          </span>
          <span className="h-px flex-1 bg-[#C9A86A]/80" aria-hidden="true" />
        </div>

        {/* Velvet rose bouquet, fitted into the sign-in letter ornament */}
        <div
          className={`${
            isCompact ? 'w-[148px] sm:w-[168px]' : 'w-[188px] sm:w-[220px]'
          } mb-1 flex items-center justify-center`}
          aria-hidden="true"
        >
          <img
            src="/assets/auth/velvet-rose-bouquet.png"
            alt=""
            className="h-auto w-full select-none object-contain drop-shadow-[0_8px_14px_rgba(90,20,28,0.22)]"
          />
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
