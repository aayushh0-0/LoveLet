import { motion } from 'framer-motion';
import * as React from 'react';
import FallingParticles from '../components/FallingParticles';
import TemplateGalleryCard from '../components/gallery/TemplateGalleryCard';
import GoldenStardustCanvas from '../components/ui/GoldenStardustCanvas';
import BouquetGalleryCard from '../features/bouquet/components/BouquetGalleryCard';
import { useReducedMotion } from '../hooks/useMedia';
import { INITIAL_TEMPLATES } from '../stores/editor';

const GALLERY_TEMPLATES = [INITIAL_TEMPLATES.birthday, INITIAL_TEMPLATES.apology] as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const GalleryPage = React.memo(() => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="desk-burgundy relative min-h-[calc(100vh-7rem)] flex items-center justify-center px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12 overflow-hidden">
      {/* Layer 0: Smooth Burgundy Desk Fade-In */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.45, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-0 desk-burgundy"
        aria-hidden="true"
      />

      {/* Layer 1: Golden Stardust Atmosphere (Strictly Behind Parchment Panel & Cards) */}
      <GoldenStardustCanvas tone="burgundy" density="rich" className="z-[1]" />

      {/* Layer 2: Falling Botanical Elements (Petals & Burgundy Maple Leaves) */}
      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
        <FallingParticles
          className="z-0 opacity-80"
          particleTypes={['maple', 'blossom']}
          density={0.6}
          animationSpeed={0.85}
        />
      </div>

      {/* Layer 3: Warm Parchment Sheet Resting on Burgundy Desk */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.62,
          delay: prefersReducedMotion ? 0 : 0.12,
          ease: EASE_OUT,
        }}
        className="parchment-sheet relative z-10 w-full max-w-[1200px] rounded-md px-5 py-9 sm:px-8 sm:py-12 md:px-14 md:py-14 border border-[#C5A16A]/45 overflow-hidden"
      >
        {/* Subtle Vintage Paper Texture Layer */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply"
          style={{
            backgroundImage: 'url("/assets/textures/parchment.svg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10">
          {/* Gallery Heading Section */}
          <header className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 relative">
            <div className="inline-flex items-center justify-center gap-3 sm:gap-5 mb-5">
              {/* Left Hand-Drawn Hearts */}
              <motion.svg
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.78 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.45,
                  delay: prefersReducedMotion ? 0 : 0.34,
                  ease: EASE_OUT,
                }}
                viewBox="0 0 44 32"
                className={`w-8 h-6 sm:w-10 sm:h-8 text-[#741B20]/80 shrink-0 ${
                  prefersReducedMotion ? '' : 'heart-float-slow'
                }`.trim()}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                aria-hidden="true"
              >
                <path d="M16 26C16 26 5 18 5 10.5C5 7.5 7.5 5.5 10.2 5.5C12.5 5.5 14.5 7 16 9C17.5 7 19.5 5.5 21.8 5.5C24.5 5.5 27 7.5 27 10.5C27 18 16 26 16 26Z" />
                <path d="M34 15C34 15 30 11 31 8C31.5 6.8 33 6.8 34 8C35 6.8 36.5 6.8 37 8C38 11 34 15 34 15Z" />
              </motion.svg>

              {/* Torn Parchment Heading Label with Burgundy Tape */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.5,
                  delay: prefersReducedMotion ? 0 : 0.24,
                  ease: EASE_OUT,
                }}
                className="relative"
              >
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 -rotate-3 w-14 sm:w-16 h-4 bg-[#741B20]/90 shadow-sm z-10"
                  aria-hidden="true"
                />
                <div className="heading-label px-6 sm:px-10 py-2.5 sm:py-3 rounded-sm">
                  <h1 className="font-serif-editorial italic text-[28px] sm:text-[36px] md:text-[42px] font-semibold text-[#741B20] leading-tight">
                    Template Gallery
                  </h1>
                </div>
              </motion.div>

              {/* Right Hand-Drawn Hearts */}
              <motion.svg
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.78 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.45,
                  delay: prefersReducedMotion ? 0 : 0.34,
                  ease: EASE_OUT,
                }}
                viewBox="0 0 44 32"
                className={`w-8 h-6 sm:w-10 sm:h-8 text-[#741B20]/80 shrink-0 ${
                  prefersReducedMotion ? '' : 'heart-float-slow'
                }`.trim()}
                style={prefersReducedMotion ? undefined : { animationDelay: '1.4s' }}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                aria-hidden="true"
              >
                <path d="M12 16C12 16 6 11 7 7.5C7.6 5.8 9.5 5.8 11 7.5C12.5 5.8 14.4 5.8 15 7.5C16 11 12 16 12 16Z" />
                <path d="M27 25C27 25 19 18 20.5 12C21.2 9.5 23.8 9.2 25.5 11.2C27.2 9.2 29.8 9.5 30.5 12C32 18 27 25 27 25Z" />
              </motion.svg>
            </div>

            {/* Subtle Antique-Gold Flourish Reveal */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.5,
                delay: prefersReducedMotion ? 0 : 0.36,
                ease: EASE_OUT,
              }}
              className="flex items-center justify-center gap-2.5 w-44 mx-auto mb-4"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-[#C9A86A]/75" />
              <span className="text-[#741B20]/80 text-[11px]">✦</span>
              <span className="h-px flex-1 bg-[#C9A86A]/75" />
            </motion.div>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.48,
                delay: prefersReducedMotion ? 0 : 0.4,
                ease: EASE_OUT,
              }}
              className="font-headline text-[17px] sm:text-[19px] text-[#493126] leading-relaxed max-w-xl mx-auto"
            >
              Choose a starting point for your digital letter, or gather a bouquet for someone
              special. Each keepsake is designed with romantic, vintage stationery aesthetics.
            </motion.p>
          </header>

          {/* Two Large Envelope-Inspired Template Cards (Staggered Entrance) */}
          <section
            aria-label="Letter templates"
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch"
          >
            {GALLERY_TEMPLATES.map((template, idx) => (
              <TemplateGalleryCard
                key={template.id}
                template={template}
                entranceDelay={idx === 0 ? 0.48 : 0.62}
              />
            ))}
          </section>

          <section aria-label="Bouquet Studio" className="mt-8 lg:mt-10">
            <BouquetGalleryCard />
          </section>
        </div>
      </motion.div>
    </section>
  );
});

GalleryPage.displayName = 'GalleryPage';
export default GalleryPage;
