import { motion } from 'framer-motion';
import * as React from 'react';
import { Link } from 'react-router-dom';
import GoldenStardustCanvas from '../../../components/ui/GoldenStardustCanvas';
import { useReducedMotion } from '../../../hooks/useMedia';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface BouquetPlaceholderShellProps {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction?: { to: string; label: string };
  secondaryAction?: { to: string; label: string };
}

const BouquetPlaceholderShell: React.FC<BouquetPlaceholderShellProps> = ({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative min-h-[calc(100vh-5.5rem)] overflow-hidden bg-[#1A1214] text-[#F8E8D0]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(116,27,32,0.38),transparent_46%),radial-gradient(circle_at_80%_80%,rgba(201,168,106,0.12),transparent_40%)]"
      />
      <GoldenStardustCanvas tone="burgundy" density="subtle" className="absolute inset-0 z-0" />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.55,
          ease: EASE_OUT,
        }}
        className="relative z-10 mx-auto flex min-h-[calc(100vh-5.5rem)] w-full max-w-3xl flex-col items-center justify-center px-4 py-12 text-center"
      >
        <div className="w-full rounded-sm border border-[#C5A16A]/45 bg-[#F8E8D0] px-6 py-10 text-[#3E2A20] shadow-[0_24px_60px_rgba(0,0,0,0.35)] sm:px-10">
          <p className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C24]/80">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif-editorial text-[32px] sm:text-[40px] font-semibold text-[#741B20] leading-tight">
            {title}
          </h1>
          <div className="mx-auto mt-4 mb-5 h-px w-28 bg-[#C5A16A]/75" />
          <p className="mx-auto max-w-xl font-headline text-[17px] sm:text-[19px] leading-relaxed text-[#493126]">
            {description}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {primaryAction && (
              <Link to={primaryAction.to} className="btn-vintage-primary inline-flex px-5 py-2.5 text-[16px]">
                {primaryAction.label}
              </Link>
            )}
            {secondaryAction && (
              <Link
                to={secondaryAction.to}
                className="inline-flex items-center justify-center rounded-[8px] border border-[#C5A16A]/80 bg-[#FFF4E2] px-5 py-2.5 font-cormorant text-[16px] font-semibold text-[#741B20] transition-colors hover:bg-[#FFF9EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8E8D0]"
              >
                {secondaryAction.label}
              </Link>
            )}
          </div>

          <div className="mt-6">
            <Link
              to="/gallery"
              className="font-label text-[13px] font-semibold text-[#741B20] underline underline-offset-4 hover:text-[#5E1418] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] rounded-sm"
            >
              Back to Gallery
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default BouquetPlaceholderShell;
