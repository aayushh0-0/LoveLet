import { motion, useMotionValue, useSpring } from 'framer-motion';
import * as React from 'react';
import { Link } from 'react-router-dom';
import type { TemplateDefinition, TemplateId } from '@letters/shared';
import { useReducedMotion } from '../../hooks/useMedia';

interface TemplateGalleryCardProps {
  template: TemplateDefinition;
  entranceDelay?: number;
}

interface CardVisualConfig {
  airmailClass: string;
  focusRingClass: string;
  hoverGlowClass: string;
  rippleBorderClass: string;
  backgroundImageUrl: string;
  backgroundPosition: string;
  stampRotationClass: string;
  waxClass: string;
  waxBorderClass: string;
  stickerSrc: string;
  stickerAlt: string;
  stickerPositionClass: string;
}

const CARD_VISUALS: Record<TemplateId, CardVisualConfig> = {
  birthday: {
    airmailClass: 'airmail-burgundy',
    focusRingClass: 'focus-visible:ring-[#741B20]',
    hoverGlowClass:
      'hover:shadow-[0_22px_46px_rgba(116,27,32,0.28),0_0_24px_rgba(201,168,106,0.26)]',
    rippleBorderClass: 'border-[#FFF4E2]/80',
    backgroundImageUrl: '/assets/backgrounds/birthday-parchment-background.png',
    backgroundPosition: '18% center',
    stampRotationClass: 'rotate-2',
    waxClass: 'wax-burgundy',
    waxBorderClass: 'border-[#4E1014]',
    stickerSrc: '/assets/templates/birthday-tulips-sticker.png',
    stickerAlt: 'Watercolor pink tulip bouquet tied with twine',
    stickerPositionClass:
      'right-2 sm:right-4 bottom-2 sm:bottom-3 rotate-[6deg] group-hover:rotate-[2.5deg] group-hover:-translate-y-0.5',
  },
  apology: {
    airmailClass: 'airmail-sage',
    focusRingClass: 'focus-visible:ring-[#657451]',
    hoverGlowClass:
      'hover:shadow-[0_22px_46px_rgba(73,86,57,0.26),0_0_24px_rgba(167,184,142,0.3)]',
    rippleBorderClass: 'border-[#D8E3D1]/85',
    backgroundImageUrl: '/assets/backgrounds/sage-botanical-background.png',
    backgroundPosition: '24% center',
    stampRotationClass: '-rotate-2',
    waxClass: 'wax-olive',
    waxBorderClass: 'border-[#313B25]',
    stickerSrc: '/assets/templates/apology-hamster-sticker.png',
    stickerAlt: "Watercolor hamster holding paws with I'm sorry message",
    stickerPositionClass:
      'left-2 sm:left-4 bottom-2 sm:bottom-3 -rotate-[6deg] group-hover:-rotate-[2.5deg] group-hover:-translate-y-0.5',
  },
};

const BirthdayStampIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="64" height="64" fill="#F8E8D0" />
    <rect x="3" y="3" width="58" height="58" stroke="#8B2528" strokeWidth="1" strokeOpacity="0.45" />
    <text
      x="10"
      y="14"
      fill="#741B20"
      fontSize="7.5"
      fontFamily="Playfair Display, Georgia, serif"
      fontWeight="700"
    >
      25¢
    </text>
    <text
      x="54"
      y="13"
      textAnchor="end"
      fill="#657451"
      fontSize="5.5"
      fontFamily="EB Garamond, Georgia, serif"
      letterSpacing="0.8"
    >
      AIRMAIL
    </text>
    {/* Vintage tiered birthday cake */}
    <path d="M18 46H46V37C46 35.8 45 35 43.8 35H20.2C19 35 18 35.8 18 37V46Z" fill="#E8C9B5" stroke="#741B20" strokeWidth="1.2" />
    <path d="M22 35V28.5C22 27.6 22.8 27 23.7 27H40.3C41.2 27 42 27.6 42 28.5V35" fill="#FFF4E2" stroke="#741B20" strokeWidth="1.2" />
    <path d="M18 39C21 41.5 24 38.5 27 40.5C30 42.5 34 38.5 37 40.5C40 42.5 43 39 46 39" stroke="#8B2528" strokeWidth="1.2" strokeLinecap="round" />
    {/* Candles */}
    <line x1="27" y1="27" x2="27" y2="21" stroke="#657451" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="32" y1="27" x2="32" y2="19" stroke="#8B2528" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="37" y1="27" x2="37" y2="21" stroke="#657451" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M27 17.5C28.2 19 28.2 20.5 27 21C25.8 20.5 25.8 19 27 17.5Z" fill="#D99B26" />
    <path d="M32 15.5C33.4 17.2 33.4 18.8 32 19.3C30.6 18.8 30.6 17.2 32 15.5Z" fill="#D99B26" />
    <path d="M37 17.5C38.2 19 38.2 20.5 37 21C35.8 20.5 35.8 19 37 17.5Z" fill="#D99B26" />
    <line x1="14" y1="47" x2="50" y2="47" stroke="#741B20" strokeWidth="1.2" strokeLinecap="round" />
    <text
      x="32"
      y="56"
      textAnchor="middle"
      fill="#493126"
      fontSize="5.2"
      fontFamily="EB Garamond, Georgia, serif"
      letterSpacing="0.8"
    >
      CELEBRATION
    </text>
  </svg>
);

const SkyBotanicalStampIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="skyStampGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#D7E5EC" />
        <stop offset="65%" stopColor="#EFE6D8" />
        <stop offset="100%" stopColor="#DFDFCA" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" fill="url(#skyStampGrad)" />
    <rect x="3" y="3" width="58" height="58" stroke="#657451" strokeWidth="1" strokeOpacity="0.5" />
    <text
      x="9"
      y="14"
      fill="#495639"
      fontSize="7.5"
      fontFamily="Playfair Display, Georgia, serif"
      fontWeight="700"
    >
      20¢
    </text>
    <text
      x="55"
      y="13"
      textAnchor="end"
      fill="#495639"
      fontSize="5.5"
      fontFamily="EB Garamond, Georgia, serif"
      letterSpacing="0.8"
    >
      POSTAGE
    </text>
    <path d="M10 31C13 27 18 27 21 29C24 26 30 27 32 31H10Z" fill="#FFF8EC" fillOpacity="0.85" />
    <path d="M36 25C39 22 44 22 47 24C50 22 54 23 56 26H36Z" fill="#FFF8EC" fillOpacity="0.75" />
    <path d="M22 48C27 39 34 31 44 22" stroke="#495639" strokeWidth="1.4" strokeLinecap="round" />
    <ellipse cx="29" cy="36" rx="4.2" ry="2" transform="rotate(-40 29 36)" fill="#657451" />
    <ellipse cx="35" cy="34" rx="4" ry="1.9" transform="rotate(20 35 34)" fill="#7A8A65" />
    <ellipse cx="38" cy="27" rx="3.8" ry="1.8" transform="rotate(-35 38 27)" fill="#657451" />
    <circle cx="44" cy="22" r="2.2" fill="#8B7AAE" />
    <text
      x="32"
      y="56"
      textAnchor="middle"
      fill="#493126"
      fontSize="5.2"
      fontFamily="EB Garamond, Georgia, serif"
      letterSpacing="0.8"
    >
      PEACE &amp; GRACE
    </text>
  </svg>
);

const BabysBreathSprig: React.FC = () => (
  <svg
    viewBox="0 0 80 180"
    className="pointer-events-none absolute left-2 sm:left-3 bottom-12 z-20 w-14 sm:w-16 h-36 sm:h-44 text-[#493126]/70 transition-transform duration-500 group-hover:rotate-2 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:translate-y-0"
    fill="none"
    aria-hidden="true"
  >
    <path d="M18 174C24 128 32 82 42 24" stroke="#657451" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M27 118C18 100 14 82 14 66" stroke="#657451" strokeWidth="1.1" />
    <path d="M33 88C44 72 52 56 58 38" stroke="#657451" strokeWidth="1.1" />
    <circle cx="42" cy="22" r="4" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
    <circle cx="34" cy="34" r="3.5" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
    <circle cx="52" cy="36" r="3.5" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
    <circle cx="14" cy="64" r="3.5" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
    <circle cx="22" cy="78" r="3" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
    <circle cx="58" cy="38" r="3" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
    <circle cx="46" cy="54" r="3.5" fill="#FFFDF8" stroke="#C5A16A" strokeWidth="0.7" />
  </svg>
);

const LavenderSprig: React.FC = () => (
  <svg
    viewBox="0 0 80 170"
    className="pointer-events-none absolute right-2 sm:right-3 bottom-12 z-20 w-14 sm:w-16 h-36 sm:h-40 transition-transform duration-500 group-hover:-rotate-2 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:translate-y-0"
    fill="none"
    aria-hidden="true"
  >
    <path d="M36 164C40 120 46 78 52 26" stroke="#657451" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M40 112C30 96 24 80 20 62" stroke="#657451" strokeWidth="1.1" />
    <ellipse cx="52" cy="26" rx="3.2" ry="5" transform="rotate(10 52 26)" fill="#7B6B9E" />
    <ellipse cx="48" cy="38" rx="3" ry="4.5" transform="rotate(-12 48 38)" fill="#8B7AAE" />
    <ellipse cx="54" cy="46" rx="3" ry="4.5" transform="rotate(15 54 46)" fill="#6D5E8F" />
    <ellipse cx="46" cy="56" rx="3" ry="4.5" transform="rotate(-10 46 56)" fill="#7B6B9E" />
    <ellipse cx="20" cy="60" rx="2.8" ry="4.5" transform="rotate(-18 20 60)" fill="#8B7AAE" />
    <ellipse cx="26" cy="74" rx="2.8" ry="4" transform="rotate(12 26 74)" fill="#6D5E8F" />
  </svg>
);

const TemplateGalleryCard: React.FC<TemplateGalleryCardProps> = ({
  template,
  entranceDelay = 0.46,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const visuals = CARD_VISUALS[template.id];
  const isBirthday = template.id === 'birthday';
  const [rippleKey, setRippleKey] = React.useState(0);
  const [isSelecting, setIsSelecting] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24 });

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const canTilt =
    !prefersReducedMotion &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (!canTilt) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rawRotateY.set(Math.max(-4, Math.min(4, px * 7.5)));
      rawRotateX.set(Math.max(-4, Math.min(4, -py * 7.5)));
    },
    [canTilt, rawRotateX, rawRotateY]
  );

  const handlePointerLeave = React.useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }, [rawRotateX, rawRotateY]);

  const handleCardSelect = React.useCallback(() => {
    if (prefersReducedMotion) return;
    setRippleKey((k) => k + 1);
    setIsSelecting(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsSelecting(false);
    }, 320);
  }, [prefersReducedMotion]);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.56,
        delay: prefersReducedMotion ? 0 : entranceDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <motion.div
        style={prefersReducedMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="h-full"
      >
        <Link
          to={`/create?template=${template.id}`}
          id={`template-${template.id}`}
          data-template-id={template.id}
          aria-label={`Choose the ${template.name} template`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCardSelect}
          className={`group block relative h-full rounded-sm transition-all duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.985] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 ${visuals.focusRingClass} focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8E8D0] ${visuals.hoverGlowClass} ${
            isSelecting ? 'ring-2 ring-[#C9A86A] ring-offset-2 ring-offset-[#F8E8D0]' : ''
          }`.trim()}
        >
          {/* Outer Diagonal Airmail Frame with Subtle Border Shimmer */}
          <div
            className={`${visuals.airmailClass} card-border-shimmer relative overflow-hidden p-[9px] sm:p-[11px] rounded-sm h-full`}
          >
            {/* Warm Parchment Envelope Interior */}
            <div className="relative z-10 bg-[#F8E8D0] min-h-[340px] sm:min-h-[360px] h-full rounded-sm overflow-hidden border border-[#C5A16A]/50 flex flex-col justify-between">
              {/* Layer 2: Vintage Stationery Paper Background */}
              <div
                data-testid={`card-background-${template.id}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                  backgroundImage: `url("${visuals.backgroundImageUrl}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: visuals.backgroundPosition,
                  backgroundRepeat: 'no-repeat',
                }}
              />

              {/* Layer 3 & 4: Torn-Paper Inner Letter Layer + Card Title & Subtitle */}
              <div className="torn-flap relative z-10 bg-[#FFF4E2]/70 px-6 sm:px-8 pt-10 pb-20 shadow-sm border-b border-[#C5A16A]/30">
                {/* Upper-Right Vintage Postage Stamp + Wavy Cancellation */}
                <div className="absolute top-4 right-4 sm:top-5 sm:right-6 flex items-start gap-1">
                  <svg
                    viewBox="0 0 60 28"
                    className="w-10 sm:w-14 h-6 sm:h-7 text-[#493126]/50 mt-2 transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    aria-hidden="true"
                  >
                    <path d="M2 6C10 2 18 10 26 6C34 2 42 10 50 6C54 4 56 5 58 6" />
                    <path d="M2 13C10 9 18 17 26 13C34 9 42 17 50 13C54 11 56 12 58 13" />
                    <path d="M2 20C10 16 18 24 26 20C34 16 42 24 50 20C54 18 56 19 58 20" />
                  </svg>
                  <div
                    className={`gallery-postage-stamp shimmer-sweep-overlay w-14 h-14 sm:w-16 sm:h-16 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.05] group-hover:rotate-0 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100 ${visuals.stampRotationClass}`}
                  >
                    {isBirthday ? <BirthdayStampIllustration /> : <SkyBotanicalStampIllustration />}
                  </div>
                </div>

                {/* Centered Letter Title & Subtitle */}
                <div className="relative z-10 text-center max-w-[220px] sm:max-w-xs mx-auto pt-6 sm:pt-4">
                  <h2 className="font-serif-editorial text-[24px] sm:text-[28px] font-semibold text-[#741B20] leading-snug">
                    {template.name}
                  </h2>
                  <div className="h-px w-28 sm:w-36 bg-[#C5A16A]/70 mx-auto my-3 transition-all duration-300 group-hover:w-36 sm:group-hover:w-44 motion-reduce:transition-none" />
                  <p className="font-headline italic text-[17px] sm:text-[19px] text-[#493126]">
                    A little note, just for you
                  </p>
                  <div
                    className="flex items-center justify-center gap-2 mt-3 text-[#741B20]/75"
                    aria-hidden="true"
                  >
                    <span className="h-px w-6 bg-[#C5A16A]" />
                    <span className="text-sm transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none">
                      ♡
                    </span>
                    <span className="h-px w-6 bg-[#C5A16A]" />
                  </div>
                </div>
              </div>

              {/* Pressed Botanical Sprig Draping Over Envelope Fold */}
              {isBirthday ? <BabysBreathSprig /> : <LavenderSprig />}

              {/* Supplied Die-Cut Stationery Sticker Accent */}
              <img
                src={visuals.stickerSrc}
                alt={visuals.stickerAlt}
                loading="lazy"
                decoding="async"
                className={`pointer-events-none absolute z-20 w-[72px] sm:w-[90px] h-auto select-none drop-shadow-[0_4px_8px_rgba(73,49,38,0.22)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${visuals.stickerPositionClass}`}
              />

              {/* Layer 6 & 7: Bottom Natural Twine & Living Wax Seal */}
              <div className="relative z-20 h-20 flex items-center justify-center">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#B49164] shadow-sm" />
                <svg viewBox="0 0 120 30" className="w-28 h-8 relative z-10" fill="none" aria-hidden="true">
                  <path d="M40 14L12 24" stroke="#B49164" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M80 14L108 24" stroke="#B49164" strokeWidth="1.5" strokeLinecap="round" />
                </svg>

                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 h-14 w-14 flex items-center justify-center">
                  {!prefersReducedMotion && rippleKey > 0 && (
                    <span
                      key={`seal-ripple-${rippleKey}`}
                      aria-hidden="true"
                      className={`wax-seal-ripple pointer-events-none absolute inset-0 rounded-full border-2 ${visuals.rippleBorderClass}`}
                    />
                  )}
                  <div
                    className={`${visuals.waxClass} shimmer-sweep-overlay relative flex h-14 w-14 items-center justify-center rounded-full border ${visuals.waxBorderClass} transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-0.5 group-active:scale-95 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0 ${
                      prefersReducedMotion ? '' : 'wax-seal-idle'
                    }`.trim()}
                  >
                    <div className="absolute inset-[5px] rounded-full border border-[#FFF4E2]/25" />
                    {isBirthday ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-6 h-6 text-[#FFF4E2]/55"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        aria-hidden="true"
                      >
                        <path d="M12 20.5l-1.3-1.2C5.8 14.9 3 12.3 3 9c0-2.6 2-4.5 4.5-4.5 1.5 0 3 .7 3.8 1.9h1.4c.8-1.2 2.3-1.9 3.8-1.9 2.5 0 4.5 1.9 4.5 4.5 0 3.3-2.8 5.9-7.7 10.3L12 20.5z" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-6 h-6 text-[#FFF4E2]/60"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        aria-hidden="true"
                      >
                        <path d="M12 19V5" strokeLinecap="round" />
                        <path d="M12 14C9.5 13.5 8 11.8 8 10C9.8 10 11.4 11.5 12 14Z" />
                        <path d="M12 11.5C14.5 11 16 9.3 16 7.5C14.2 7.5 12.6 9 12 11.5Z" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default TemplateGalleryCard;
