import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layers, Mail } from 'lucide-react';
import * as React from 'react';
import FallingParticles from '../components/FallingParticles';
import FeatureStrip from '../components/home/FeatureStrip';
import { useReducedMotion } from '../hooks/useMedia';

const HomePage = React.memo(() => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative min-h-[calc(100vh-6.5rem)] flex flex-col items-center justify-center px-4 sm:px-6 pt-10 sm:pt-14 pb-16 sm:pb-20 overflow-hidden bg-[#F7E8CF]">
      {/* Warm Sunlit Antique Parchment Base & Ambient Texture */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 68% 18%, rgba(255, 250, 236, 0.92) 0%, rgba(247, 232, 207, 0.72) 52%, rgba(235, 212, 178, 0.85) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-20 mix-blend-multiply"
        style={{
          backgroundImage: 'url("/assets/homepage/ambient-parchment.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        aria-hidden="true"
      />

      {/* Upper-Left Cherry Blossom Branch */}
      <img
        src="/assets/homepage/cherry-blossom-branch.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-2 -left-4 sm:top-0 sm:left-0 z-0 w-44 sm:w-64 md:w-80 lg:w-[360px] h-auto opacity-90 drop-shadow-[0_10px_18px_rgba(60,51,37,0.14)]"
      />

      {/* Upper-Right Burgundy Maple Leaves */}
      <div
        className="pointer-events-none select-none absolute top-2 right-1 sm:top-4 sm:right-5 z-0 flex items-start"
        aria-hidden="true"
      >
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

      {/* Mid/Lower-Left Layered Stationery Accent (Tablet & Desktop) */}
      <div
        className="pointer-events-none select-none hidden md:block absolute -left-16 lg:-left-10 bottom-14 z-0"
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
      </div>

      {/* Mid-Right Vintage Rose Postage Stamp & Lower-Right Torn Parchment */}
      <img
        src="/assets/homepage/rose-stamp.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute right-3 md:right-8 lg:right-14 top-[36%] z-0 w-16 md:w-20 lg:w-24 h-auto rotate-[8deg] opacity-90 drop-shadow-[0_6px_14px_rgba(60,51,37,0.2)]"
      />
      <div
        className="pointer-events-none select-none hidden md:block absolute -right-14 lg:-right-8 bottom-8 z-0"
        aria-hidden="true"
      >
        <img
          src="/assets/homepage/torn-parchment.png"
          alt=""
          className="w-48 lg:w-64 h-auto rotate-[-8deg] opacity-80 drop-shadow-[0_12px_24px_rgba(60,51,37,0.16)]"
        />
      </div>

      {/* Subtle Bottom Corner Botanical Sprigs */}
      <img
        src="/assets/decor/leaf-sprig.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-3 left-2 sm:left-6 z-0 w-16 sm:w-24 h-auto opacity-30"
      />
      <img
        src="/assets/decor/leaf-sprig.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-3 right-2 sm:right-6 z-0 w-16 sm:w-24 h-auto opacity-30 -scale-x-100"
      />

      {/* Living Botanical Atmosphere: Falling Blossoms, Petals & Maple Leaves */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        <FallingParticles density={1.15} animationSpeed={0.95} />
      </div>

      {/* Main Centered Hero Column */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.65, ease: 'easeOut' }}
        className="relative z-20 w-full max-w-[780px] flex flex-col items-center text-center px-2 sm:px-4"
      >
        {/* Central Burgundy Wax-Seal Emblem with Flanking Botanical Branches & Twine Bow */}
        <div className="relative flex items-center justify-center mb-5 sm:mb-6 group">
          {/* Left Botanical Branch + White Blossom */}
          <svg
            viewBox="0 0 88 46"
            className="w-16 sm:w-20 h-auto -mr-2 text-[#657451]"
            fill="none"
            aria-hidden="true"
          >
            <path d="M84 26C60 26 36 22 10 14" stroke="#8F733A" strokeWidth="1.2" strokeLinecap="round" />
            <ellipse cx="32" cy="18" rx="8" ry="3.5" transform="rotate(-18 32 18)" fill="#C9D7BE" stroke="#657451" strokeWidth="0.7" />
            <ellipse cx="48" cy="27" rx="8.5" ry="3.5" transform="rotate(14 48 27)" fill="#D8E3D1" stroke="#657451" strokeWidth="0.7" />
            <circle cx="62" cy="22" r="6" fill="#FFFDF8" stroke="#C9A86A" strokeWidth="0.8" />
            <circle cx="62" cy="22" r="2" fill="#D99B26" />
          </svg>

          {/* Sculpted Burgundy Wax Seal with Center Envelope Emblem */}
          <div className="relative flex flex-col items-center">
            <div className="wax-seal-rose relative z-10 flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full border-2 border-[#5E1920] ring-2 ring-[#C9A86A]/45 shadow-[0_10px_22px_rgba(73,49,38,0.28)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
              <div className="absolute inset-[5px] rounded-full border border-[#C9A86A]/55" />
              <Mail
                className="h-6 w-6 sm:h-7 sm:w-7 text-[#FFF4E2] relative z-10"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>
            {/* Delicate Twine Bow Below Seal */}
            <svg
              viewBox="0 0 64 26"
              className="w-14 h-6 -mt-2 relative z-0"
              fill="none"
              aria-hidden="true"
            >
              <path d="M32 4C22 0 14 6 18 12C22 16 30 9 32 5Z" stroke="#B49164" strokeWidth="1.5" fill="#DFC7A3" fillOpacity="0.45" />
              <path d="M32 4C42 0 50 6 46 12C42 16 34 9 32 5Z" stroke="#B49164" strokeWidth="1.5" fill="#DFC7A3" fillOpacity="0.45" />
              <path d="M31 6L20 23M33 6L44 23" stroke="#B49164" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          {/* Right Botanical Branch + White Blossom */}
          <svg
            viewBox="0 0 88 46"
            className="w-16 sm:w-20 h-auto -ml-2 text-[#657451] -scale-x-100"
            fill="none"
            aria-hidden="true"
          >
            <path d="M84 26C60 26 36 22 10 14" stroke="#8F733A" strokeWidth="1.2" strokeLinecap="round" />
            <ellipse cx="32" cy="18" rx="8" ry="3.5" transform="rotate(-18 32 18)" fill="#C9D7BE" stroke="#657451" strokeWidth="0.7" />
            <ellipse cx="48" cy="27" rx="8.5" ry="3.5" transform="rotate(14 48 27)" fill="#D8E3D1" stroke="#657451" strokeWidth="0.7" />
            <circle cx="62" cy="22" r="6" fill="#FFFDF8" stroke="#C9A86A" strokeWidth="0.8" />
            <circle cx="62" cy="22" r="2" fill="#D99B26" />
          </svg>
        </div>

        {/* Eyebrow with Flanking Gold Hairlines */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4 w-full max-w-[440px]">
          <span className="h-px flex-1 bg-[#C9A86A]/65" aria-hidden="true" />
          <span className="font-label font-semibold text-[11px] sm:text-[12px] text-[#3C3325] uppercase tracking-[0.22em] whitespace-nowrap">
            ROMANTIC • WHIMSICAL • PREMIUM
          </span>
          <span className="h-px flex-1 bg-[#C9A86A]/65" aria-hidden="true" />
        </div>

        {/* Main 3-Line Hero Headline */}
        <h1 className="text-[#4F2D1D] font-display font-bold text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.06] text-balance mb-5">
          <span className="block tracking-[-0.015em]">Create moments</span>
          <span className="block tracking-[-0.015em]">that</span>
          <span className="inline-flex items-center justify-center gap-2.5 sm:gap-4 font-script font-semibold text-[#76242B] text-[clamp(2.65rem,6.6vw,4.85rem)] leading-[1.08] mt-0.5">
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4 sm:h-5 sm:w-5 text-[#C9A86A] shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
            </svg>
            <span>last forever.</span>
            <span className="text-[#76242B]/85 text-[0.65em] font-normal" aria-hidden="true">
              ♡
            </span>
          </span>
        </h1>

        {/* Supporting Description */}
        <p className="max-w-[560px] mx-auto text-[#3C3325]/90 font-display text-[17px] sm:text-[19px] leading-[1.6]">
          Design personalized, interactive digital letters for the people you love. Crafted like
          vintage stationery, with romantic flourishes and whimsical surprises.
        </p>

        {/* ONLY ONE Primary Hero CTA: Browse Templates -> */}
        <div className="mt-8 sm:mt-9">
          <button
            type="button"
            onClick={() => navigate('/gallery')}
            className="group relative inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-[#892B33] to-[#681C22] border border-[#C9A86A] px-8 py-3.5 min-h-[52px] font-display font-semibold text-[18px] text-[#FFF4E2] shadow-[0_10px_24px_rgba(118,36,43,0.28),0_2px_6px_rgba(60,51,37,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(118,36,43,0.34)] active:translate-y-0 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7E8CF]"
          >
            <span
              className="pointer-events-none absolute inset-[3px] rounded-full border border-[#C9A86A]/45"
              aria-hidden="true"
            />
            <Layers className="h-4 w-4 text-[#FFF4E2]/95 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>Browse Templates</span>
            <span
              className="text-[#C9A86A] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            >
              →
            </span>
          </button>
        </div>

        {/* Four Feature Strip */}
        <FeatureStrip />

        {/* Gold Divider with Bow Ornament + Closing Quote */}
        <div className="w-full max-w-[460px] mx-auto mt-10 sm:mt-12 flex flex-col items-center">
          <div className="flex items-center gap-3 w-full opacity-80" aria-hidden="true">
            <span className="h-px flex-1 bg-[#C9A86A]/65" />
            <img src="/assets/decor/bow.svg" alt="" width="24" height="24" className="opacity-85" />
            <span className="h-px flex-1 bg-[#C9A86A]/65" />
          </div>

          <p className="mt-5 font-script text-[28px] sm:text-[32px] text-[#5A321F] italic leading-snug">
            &ldquo;My dearest,&rdquo;
          </p>

          <div
            className="flex items-center justify-center gap-2.5 w-44 mt-2.5 text-[#76242B]/80"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-[#C9A86A]/60" />
            <span className="text-xs">♡</span>
            <span className="h-px flex-1 bg-[#C9A86A]/60" />
          </div>
        </div>
      </motion.div>
    </section>
  );
});

HomePage.displayName = 'HomePage';
export default HomePage;
