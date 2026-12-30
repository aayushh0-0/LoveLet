import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Layers } from 'lucide-react';
import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import FallingParticles from '../components/FallingParticles';
import GoldenStardustCanvas from '../components/ui/GoldenStardustCanvas';
import { useReducedMotion } from '../hooks/useMedia';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const HomePage = React.memo(() => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const timersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const [isSealPressed, setIsSealPressed] = React.useState(false);

  // Subtle decorative background parallax (never applied to text or buttons)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 20 });
  const branchParallaxX = useTransform(smoothX, [-1, 1], [-7, 7]);
  const branchParallaxY = useTransform(smoothY, [-1, 1], [-5, 5]);
  const mapleParallaxX = useTransform(smoothX, [-1, 1], [8, -8]);
  const mapleParallaxY = useTransform(smoothY, [-1, 1], [-5, 5]);
  const cornerParallaxX = useTransform(smoothX, [-1, 1], [-5, 5]);
  const cornerParallaxY = useTransform(smoothY, [-1, 1], [5, -5]);

  const scheduleTimer = React.useCallback((fn: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
  }, []);

  React.useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, [prefersReducedMotion, scheduleTimer]);

  const canParallax =
    !prefersReducedMotion &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  const handleSectionPointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!canParallax) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerX.set(Math.max(-1, Math.min(1, nx)));
      pointerY.set(Math.max(-1, Math.min(1, ny)));
    },
    [canParallax, pointerX, pointerY]
  );

  const handleSectionPointerLeave = React.useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const handleSealPress = React.useCallback(() => {
    if (prefersReducedMotion) return;
    setIsSealPressed(true);
    scheduleTimer(() => {
      setIsSealPressed(false);
    }, 180);
  }, [prefersReducedMotion, scheduleTimer]);

  return (
    <section
      onPointerMove={handleSectionPointerMove}
      onPointerLeave={handleSectionPointerLeave}
      className="relative flex h-full min-h-0 flex-col items-center justify-center overflow-hidden bg-[#F7E8CF] px-4 py-3 sm:px-6 sm:py-4"
    >
      {/* Layer 0: Warm Sunlit Antique Parchment Base & Ambient Texture (Fade In seamlessly from Header) */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.45, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(180deg, #F7E8CF 0%, rgba(247, 232, 207, 0) 14%), radial-gradient(ellipse at 68% 18%, rgba(255, 250, 236, 0.92) 0%, rgba(247, 232, 207, 0.72) 52%, rgba(235, 212, 178, 0.85) 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-20 mix-blend-multiply"
          style={{
            backgroundImage: 'url("/assets/homepage/ambient-parchment.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      </motion.div>

      {/* Layer 1: Golden Stardust Atmosphere (Strictly Behind Navbar, Text, Buttons & Artwork) */}
      <GoldenStardustCanvas tone="parchment" density="rich" className="z-[1]" />

      {/* Layer 2: Living Botanical Atmosphere (Falling Blossoms, Petals & Rotating Maple Leaves) */}
      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
        <FallingParticles density={1.05} animationSpeed={0.92} />
      </div>

      {/* Layer 3: Existing Decorative Stationery & Botanical Artwork (Subtle Sway + Pointer Parallax) */}
      {/* Upper-Left Cherry Blossom Branch */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.55,
          delay: prefersReducedMotion ? 0 : 0.1,
          ease: EASE_OUT,
        }}
        style={prefersReducedMotion ? undefined : { x: branchParallaxX, y: branchParallaxY }}
        className="pointer-events-none select-none absolute -top-2 -left-4 sm:top-0 sm:left-0 z-[3]"
        aria-hidden="true"
      >
        <img
          src="/assets/homepage/cherry-blossom-branch.png"
          alt=""
          className={`w-44 sm:w-64 md:w-80 lg:w-[360px] h-auto opacity-90 drop-shadow-[0_10px_18px_rgba(60,51,37,0.14)] ${
            prefersReducedMotion ? '' : 'botanical-branch-sway'
          }`.trim()}
        />
      </motion.div>

      {/* Upper-Right Burgundy Maple Leaves */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.55,
          delay: prefersReducedMotion ? 0 : 0.14,
          ease: EASE_OUT,
        }}
        style={prefersReducedMotion ? undefined : { x: mapleParallaxX, y: mapleParallaxY }}
        className="pointer-events-none select-none absolute top-2 right-1 sm:top-4 sm:right-5 z-[3] flex items-start"
        aria-hidden="true"
      >
        <div className={`flex items-start ${prefersReducedMotion ? '' : 'maple-leaf-sway'}`.trim()}>
          <img
            src="/assets/homepage/maple-leaf-burgundy.png"
            alt=""
            className="w-20 sm:w-28 md:w-36 h-auto -rotate-[22deg] opacity-90 drop-shadow-[0_8px_16px_rgba(60,51,37,0.18)]"
          />
          <img
            src="/assets/homepage/maple-leaf-burgundy.png"
            alt=""
            className="w-16 sm:w-24 md:w-28 h-auto -ml-8 mt-8 sm:mt-12 rotate-[18deg] opacity-85 drop-shadow-[0_8px_16px_rgba(60,51,37,0.16)]"
          />
        </div>
      </motion.div>

      {/* Mid/Lower-Left Layered Stationery Accent (Tablet & Desktop) */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.6,
          delay: prefersReducedMotion ? 0 : 0.18,
          ease: EASE_OUT,
        }}
        style={prefersReducedMotion ? undefined : { x: cornerParallaxX, y: cornerParallaxY }}
        className="pointer-events-none select-none hidden md:block absolute -left-16 lg:-left-10 bottom-14 z-[3]"
        aria-hidden="true"
      >
        <div className="relative w-52 lg:w-64">
          <img
            src="/assets/homepage/torn-parchment.png"
            alt=""
            className="w-full h-auto -rotate-[12deg] opacity-85 drop-shadow-[0_14px_26px_rgba(60,51,37,0.18)]"
          />
          <img
            src="/assets/homepage/wax-seal-oval.png"
            alt=""
            className="absolute right-4 top-6 w-12 lg:w-14 h-auto rotate-[8deg] drop-shadow-[0_6px_12px_rgba(60,51,37,0.28)]"
          />
        </div>
      </motion.div>

      {/* Mid-Right Floating Vintage Rose Postage Stamp (with delicate hover shine) */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.55,
          delay: prefersReducedMotion ? 0 : 0.2,
          ease: EASE_OUT,
        }}
        style={prefersReducedMotion ? undefined : { x: mapleParallaxX, y: cornerParallaxY }}
        className="select-none hidden sm:block absolute right-3 md:right-8 lg:right-14 top-[36%] z-[4]"
        aria-hidden="true"
      >
        <div
          className={`shimmer-sweep-overlay rounded-[2px] ${
            prefersReducedMotion ? 'rotate-[8deg]' : 'stamp-float-idle'
          }`.trim()}
        >
          <img
            src="/assets/homepage/rose-stamp.png"
            alt=""
            className="w-16 md:w-20 lg:w-24 h-auto opacity-90 drop-shadow-[0_6px_14px_rgba(60,51,37,0.2)]"
          />
        </div>
      </motion.div>

      {/* Lower-Right Torn Parchment */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.6,
          delay: prefersReducedMotion ? 0 : 0.22,
          ease: EASE_OUT,
        }}
        style={prefersReducedMotion ? undefined : { x: mapleParallaxX, y: cornerParallaxY }}
        className="pointer-events-none select-none hidden md:block absolute -right-14 lg:-right-8 bottom-8 z-[3]"
        aria-hidden="true"
      >
        <img
          src="/assets/homepage/torn-parchment.png"
          alt=""
          className="w-48 lg:w-64 h-auto rotate-[-8deg] opacity-80 drop-shadow-[0_12px_24px_rgba(60,51,37,0.16)]"
        />
      </motion.div>

      {/* Subtle Bottom Corner Botanical Sprigs */}
      <img
        src="/assets/decor/leaf-sprig.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-3 left-2 sm:left-6 z-[3] w-16 sm:w-24 h-auto opacity-30"
      />
      <img
        src="/assets/decor/leaf-sprig.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-3 right-2 sm:right-6 z-[3] w-16 sm:w-24 h-auto opacity-30 -scale-x-100"
      />

      {/* Layer 4 (z-20): Main Centered Hero Column */}
      <div className="relative z-20 w-full max-w-[780px] flex flex-col items-center text-center px-2 sm:px-4">
        {/* Central Burgundy Wax-Seal Emblem with Flanking Botanical Branches & Twine Bow */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.84 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.55,
            delay: prefersReducedMotion ? 0 : 0.16,
            ease: EASE_OUT,
          }}
          className="group relative mb-2 flex items-center justify-center sm:mb-3"
        >
          {/* Rose envelope bouquet in place of the circular envelope seal */}
          <button
            type="button"
            onClick={handleSealPress}
            aria-label="LoveLet burgundy wax seal emblem"
            className={`relative z-10 flex w-[min(74vw,58vh,480px)] items-center justify-center bg-transparent p-0 cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7E8CF] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 ${
              prefersReducedMotion ? '' : 'wax-seal-idle'
            } ${isSealPressed ? 'scale-[0.97]' : ''}`.trim()}
          >
            <img
              src="/assets/homepage/rose-envelope-bouquet.png"
              alt=""
              className="h-auto w-full select-none object-contain drop-shadow-[0_10px_18px_rgba(73,49,38,0.22)]"
            />
          </button>
        </motion.div>

        {/* Eyebrow with Flanking Gold Hairlines */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.45,
            delay: prefersReducedMotion ? 0 : 0.28,
            ease: EASE_OUT,
          }}
          className="mb-2 flex w-full max-w-[440px] items-center justify-center gap-3 sm:mb-3 sm:gap-4"
        >
          <span className="h-px flex-1 bg-[#C9A86A]/65" aria-hidden="true" />
          <span className="font-label font-semibold text-[11px] sm:text-[12px] text-[#3C3325] uppercase tracking-[0.22em] whitespace-nowrap">
            ROMANTIC • WHIMSICAL • PREMIUM
          </span>
          <span className="h-px flex-1 bg-[#C9A86A]/65" aria-hidden="true" />
        </motion.div>

        {/* Main 3-Line Hero Headline (Staggered Reveal + Smooth Ink Wipe on "last forever.") */}
        <h1 className="mb-3 overflow-visible text-balance font-serif-editorial text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.05] text-[#4F2D1D] sm:mb-4">
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.46,
              delay: prefersReducedMotion ? 0 : 0.36,
              ease: EASE_OUT,
            }}
            className="block tracking-[-0.02em]"
          >
            Create Moments
          </motion.span>
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.44,
              delay: prefersReducedMotion ? 0 : 0.44,
              ease: EASE_OUT,
            }}
            className="mt-1 flex items-center justify-center gap-3 font-serif-editorial text-[clamp(1.05rem,2.1vw,1.35rem)] font-medium italic tracking-[0.01em]"
          >
            <span className="h-px w-10 bg-[#C9A86A]/70 sm:w-14" aria-hidden="true" />
            <span>that</span>
            <span className="h-px w-10 bg-[#C9A86A]/70 sm:w-14" aria-hidden="true" />
          </motion.span>
          <motion.span
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, clipPath: 'inset(-0.45em 100% -0.3em 0)' }
            }
            animate={{ opacity: 1, clipPath: 'inset(-0.45em 0% -0.3em 0)' }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.65,
              delay: prefersReducedMotion ? 0 : 0.52,
              ease: EASE_OUT,
            }}
            className="mt-0.5 inline-flex items-center justify-center gap-2.5 overflow-visible px-1 pb-[0.12em] pt-[0.18em] font-['Great_Vibes'] text-[clamp(2.7rem,6.4vw,4.6rem)] font-normal leading-[1.2] text-[#76242B] sm:gap-4"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4 sm:h-5 sm:w-5 text-[#C9A86A] shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
            </svg>
            <span>Last Forever</span>
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.45 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.38,
                delay: prefersReducedMotion ? 0 : 0.92,
                ease: EASE_OUT,
              }}
              className="text-[#76242B]/85 text-[0.65em] font-normal inline-block"
              aria-hidden="true"
            >
              ♡
            </motion.span>
          </motion.span>
        </h1>

        {/* Supporting Description */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.64,
            ease: EASE_OUT,
          }}
          className="mx-auto max-w-[560px] font-display text-[15px] leading-[1.45] text-[#3C3325]/90 sm:text-[17px] sm:leading-[1.5]"
        >
          Design personalized, interactive digital letters for the people you love. Crafted like
          vintage stationery, with romantic flourishes and whimsical surprises.
        </motion.p>

        {/* ONLY ONE Primary Hero CTA: Browse Templates -> */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.48,
            delay: prefersReducedMotion ? 0 : 0.74,
            ease: EASE_OUT,
          }}
          className="mt-3 sm:mt-4"
        >
          <button
            type="button"
            onClick={() => navigate('/gallery')}
            className={`group shimmer-sweep-overlay relative inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-[#892B33] to-[#681C22] border border-[#C9A86A] px-8 py-3.5 min-h-[52px] font-display font-semibold text-[18px] text-[#FFF4E2] shadow-[0_10px_24px_rgba(118,36,43,0.28),0_2px_6px_rgba(60,51,37,0.14)] cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(118,36,43,0.36),0_0_0_2px_rgba(201,168,106,0.35)] active:translate-y-0 active:scale-[0.985] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7E8CF] ${
              prefersReducedMotion ? '' : 'hero-cta-float hover:[animation-play-state:paused]'
            }`.trim()}
          >
            <span
              className="pointer-events-none absolute inset-[3px] rounded-full border border-[#C9A86A]/45"
              aria-hidden="true"
            />
            <Layers className="h-4 w-4 text-[#FFF4E2]/95 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>Browse Templates</span>
            <span
              className="text-[#C9A86A] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            >
              →
            </span>
          </button>
        </motion.div>
      </div>
    </section>
  );
});

HomePage.displayName = 'HomePage';
export default HomePage;
