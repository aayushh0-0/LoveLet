import { motion } from 'framer-motion';
import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import AmbientRosePetals from '../components/auth/AmbientRosePetals';
import GoldenStardustCanvas from '../components/auth/GoldenStardustCanvas';
import LaceLetterCard from '../components/auth/LaceLetterCard';
import SignInLetterContent from '../components/auth/SignInLetterContent';
import SignInNavbar from '../components/auth/SignInNavbar';
import VintageEnvelope from '../components/auth/VintageEnvelope';
import { useReducedMotion } from '../hooks/useMedia';
import { useAuthStore } from '../stores/auth';

interface LoginLocationState {
  from?: string;
}

const LoginPage: React.FC = () => {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);
  const isConfigured = useAuthStore((state) => state.isConfigured);
  const state = (location.state ?? {}) as LoginLocationState;
  const redirectTarget = state.from && state.from.startsWith('/') ? state.from : '/dashboard';

  if (status === 'authenticated') {
    return <Navigate to={redirectTarget} replace />;
  }

  return (
    <section className="vintage-signin-desk relative min-h-screen flex flex-col overflow-hidden text-[#3C3325]">
      {/* Layer 0: Parchment Background & Vintage Stationery Desk Artwork (Fade In) */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.45, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-35 mix-blend-multiply"
          style={{
            backgroundImage: 'url("/assets/homepage/ambient-parchment.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        <img
          src="/assets/homepage/cherry-blossom-branch.png"
          alt=""
          className="select-none absolute -top-2 -left-10 sm:-left-6 md:left-0 w-40 sm:w-56 md:w-72 lg:w-[330px] h-auto opacity-85 drop-shadow-[0_10px_18px_rgba(60,51,37,0.14)]"
        />

        <div className="select-none absolute top-14 -right-6 sm:top-16 sm:right-3 md:right-6 flex items-start">
          <img
            src="/assets/homepage/maple-leaf-burgundy.png"
            alt=""
            className="w-16 sm:w-24 md:w-32 h-auto -rotate-[20deg] opacity-85 drop-shadow-[0_8px_16px_rgba(60,51,37,0.18)]"
          />
          <img
            src="/assets/homepage/maple-leaf-burgundy.png"
            alt=""
            className="hidden sm:block w-16 md:w-24 h-auto -ml-7 mt-8 rotate-[16deg] opacity-80 drop-shadow-[0_8px_16px_rgba(60,51,37,0.16)]"
          />
        </div>

        <div className="select-none hidden md:block absolute -left-16 lg:-left-10 bottom-14">
          <div className="relative w-48 lg:w-60">
            <img
              src="/assets/homepage/torn-parchment.png"
              alt=""
              className="w-full h-auto -rotate-[12deg] opacity-80 drop-shadow-[0_14px_26px_rgba(60,51,37,0.18)]"
            />
            <img
              src="/assets/homepage/wax-seal-oval.png"
              alt=""
              className="absolute right-4 top-6 w-11 lg:w-13 h-auto rotate-[8deg] drop-shadow-[0_6px_12px_rgba(60,51,37,0.28)]"
            />
          </div>
        </div>

        <img
          src="/assets/homepage/rose-stamp.png"
          alt=""
          className="select-none hidden md:block absolute right-4 lg:right-12 top-[40%] w-18 lg:w-22 h-auto rotate-[8deg] opacity-90 drop-shadow-[0_6px_14px_rgba(60,51,37,0.2)]"
        />

        <div className="select-none hidden md:block absolute -right-14 lg:-right-8 bottom-8">
          <img
            src="/assets/homepage/torn-parchment.png"
            alt=""
            className="w-44 lg:w-60 h-auto rotate-[-8deg] opacity-75 drop-shadow-[0_12px_24px_rgba(60,51,37,0.16)]"
          />
        </div>

        <img
          src="/assets/decor/leaf-sprig.svg"
          alt=""
          className="select-none absolute bottom-3 left-2 sm:left-6 w-14 sm:w-20 h-auto opacity-25"
        />
        <img
          src="/assets/decor/leaf-sprig.svg"
          alt=""
          className="select-none absolute bottom-3 right-2 sm:right-6 w-14 sm:w-20 h-auto opacity-25 -scale-x-100"
        />
      </motion.div>

      {/* Layer 1 & 2: Full-Page Golden Stardust + Drifting Rose Petals (Strictly Behind Composition & Navbar) */}
      <GoldenStardustCanvas />
      <AmbientRosePetals />

      {/* Layer 3 (z-30): Horizontal Parchment Navbar */}
      <SignInNavbar />

      {/* Layer 4 (z-20): Centered Vintage Letter Emerging From Burgundy Envelope */}
      <div className="relative z-20 flex-1 flex items-center justify-center px-3 sm:px-6 pt-3 pb-10 sm:py-6">
        <VintageEnvelope>
          <LaceLetterCard>
            <SignInLetterContent isConfigured={isConfigured} error={error} />
          </LaceLetterCard>
        </VintageEnvelope>
      </div>
    </section>
  );
};

export default LoginPage;
