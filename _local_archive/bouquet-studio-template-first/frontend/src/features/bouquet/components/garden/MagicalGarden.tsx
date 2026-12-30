import { motion } from 'framer-motion';
import { ArrowRight, Flower2 } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../../../../hooks/useMedia';
import { GARDEN_FLOWERS } from '../../data/gardenLayout';
import '../../styles/garden.css';
import GardenAtmosphere from './GardenAtmosphere';
import GardenFlower from './GardenFlower';
import GardenFoliage from './GardenFoliage';
import GardenGrass from './GardenGrass';
import GardenHeader from './GardenHeader';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MagicalGarden: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      data-testid="magical-garden"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      className="magical-garden"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.7, ease: EASE_OUT }}
        className="absolute inset-0"
      >
        <GardenAtmosphere reducedMotion={prefersReducedMotion} />
      </motion.div>

      <GardenHeader />

      <div className="garden-cluster" data-testid="garden-cluster">
        <div className="garden-cluster-aura" aria-hidden="true" />
        <GardenGrass />
        <GardenFoliage />
        {GARDEN_FLOWERS.map((flower) => (
          <GardenFlower key={flower.id} flower={flower} />
        ))}
        <GardenFoliage layer="front" />
      </div>

      <div className="garden-hero-copy relative z-10 mx-auto flex min-h-[calc(100dvh-5.5rem)] w-full max-w-3xl flex-col items-center px-4 pb-[34vh] pt-4 text-center sm:pt-5">
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.18,
            ease: EASE_OUT,
          }}
          className="garden-kicker"
        >
          <span aria-hidden="true" className="garden-kicker-leaf" />
          Bouquet Studio
          <span aria-hidden="true" className="garden-kicker-leaf" />
        </motion.p>

        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.55,
            delay: prefersReducedMotion ? 0 : 0.28,
            ease: EASE_OUT,
          }}
          className="mt-4 font-cormorant text-[36px] font-semibold leading-[1.08] text-[#FFF1D6] sm:text-[52px] md:text-[60px]"
        >
          Magical Flower Garden
        </motion.h1>

        <div className="garden-heading-rule" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.4,
            ease: EASE_OUT,
          }}
          className="mt-3 max-w-xl font-script text-[26px] leading-snug text-[#7DE8E8] sm:text-[32px]"
        >
          Some feelings deserve more than words.
        </motion.p>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.48,
            delay: prefersReducedMotion ? 0 : 0.52,
            ease: EASE_OUT,
          }}
          className="mt-3 max-w-lg font-headline text-[17px] leading-relaxed text-[#F3E9D5] sm:text-[19px]"
        >
          Grow something beautiful for someone special.
        </motion.p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.68,
            ease: EASE_OUT,
          }}
          className="mt-5 flex w-full flex-col items-center gap-3"
        >
          <Link
            to="/bouquet/studio"
            className="garden-cta inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-full px-8 py-3.5 font-cormorant text-[20px] font-semibold tracking-[0.02em]"
          >
            <Flower2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
            Enter Bouquet Studio
            <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
          </Link>
          <Link
            to="/gallery"
            className="garden-back-link rounded-sm font-label text-[13px] font-semibold text-[#C9A86A] underline-offset-4 hover:text-[#F8E8D0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
          >
            Back to Gallery
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default MagicalGarden;
