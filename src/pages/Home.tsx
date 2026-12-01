import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as React from 'react';
import Button from '../components/ui/Button';
import FallingParticles from '../components/FallingParticles';

const HomePage = React.memo(() => {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-6 pt-20 pb-24 overflow-hidden">
      {/* Hero background: rich photographic still-life, minimally overlaid */}
      <div
        className="absolute inset-0 -z-10 overflow-hidden rounded-[28px] border border-al-border shadow-al"
        style={{
          backgroundImage: 'url("/assets/images/hero-still-life.webp")',
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
      />
      {/* Subtle central readability gradient - keeps photo rich, centers focus */}
      <div
        className="absolute inset-0 -z-10 rounded-[28px]"
        style={{
          background: 'radial-gradient(circle at center, transparent 0%, rgba(245, 233, 213, 0.25) 60%)',
        }}
      />

      {/* Falling maple leaves & cherry blossoms - restricted to hero section */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <FallingParticles className="opacity-80" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-[720px] flex flex-col items-center justify-center text-center px-4"
        style={{ minHeight: 'min(850px, calc(100svh - 5.5rem))' }}
      >
        {/* Wax-seal emblem with botanical branches */}
        <div className="relative flex items-center justify-center gap-6 mb-10">
          <img
            src="/assets/decor/leaf-sprig.svg"
            alt=""
            width="60"
            height="60"
            className="text-al-forest opacity-70 self-start mt-4"
            aria-hidden="true"
          />
          <img
            src="/assets/decor/wax-seal-envelope.svg"
            alt=""
            width="100"
            height="100"
            className="animate-float z-10"
            aria-hidden="true"
          />
          <img
            src="/assets/decor/leaf-sprig.svg"
            alt=""
            width="60"
            height="60"
            className="text-al-forest opacity-70 self-start mt-4 rotate-180"
            aria-hidden="true"
          />
        </div>

        {/* Eyebrow / Kicker */}
        <span className="mb-6 inline-block text-al-forest-deep font-display font-semibold text-xs md:text-sm uppercase tracking-[.2em]">
          Romantic • Whimsical • Premium
        </span>

        {/* Main Headline - explicit 3-line structure */}
        <h1 className="text-al-forest-deep font-display font-bold text-[clamp(2.5rem,6vw,5rem)] leading-[1.05] text-balance mb-4">
          <span className="block">Create moments</span>
          <span className="block">that</span>
          <span className="block italic font-medium">last forever.</span>
        </h1>

        {/* Supporting paragraph */}
        <p className="max-w-[560px] mx-auto mt-0 text-al-muted font-display font-medium text-[clamp(0.95rem,1.4vw,1.2rem)] leading-1.6">
          Design personalized, interactive digital letters for the people you love.
          Crafted like vintage stationery, with romantic flourishes and whimsical surprises.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-10">
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate('/gallery')}
            className="flex items-center justify-center gap-2"
          >
            <img src="/assets/icons/layers.svg" alt="" width="16" height="16" aria-hidden="true" />
            <span>Browse Templates</span>
            <span className="text-al-antique-gold">→</span>
          </Button>
          <Button
            variant="tertiary"
            size="lg"
            onClick={() => navigate('/create')}
            className="flex items-center justify-center gap-2"
          >
            <img src="/assets/icons/pen-nib.svg" alt="" width="16" height="16" aria-hidden="true" />
            <span>Create a Letter</span>
          </Button>
        </div>

        {/* Gold divider with bow ornament */}
        <div className="flex items-center gap-3 mt-14 text-al-antique-gold opacity-60">
          <div className="flex-1 h-[1px] bg-al-antique-gold/50" />
          <img src="/assets/decor/bow.svg" alt="" width="28" height="28" aria-hidden="true" />
          <div className="flex-1 h-[1px] bg-al-antique-gold/50" />
        </div>

        {/* Handwritten preview near bottom */}
        <div className="mt-20">
          <div className="font-script text-2xl md:text-3xl text-al-forest-deep italic">
            &ldquo;My dearest,&rdquo;
          </div>
        </div>
      </motion.div>

    </section>
  );
});

HomePage.displayName = 'HomePage';
export default HomePage;
