import { motion } from 'framer-motion';
import * as React from 'react';
import { Feather, Gift, Mail, Stamp, type LucideIcon } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useMedia';

export interface HomeFeatureItem {
  id: string;
  label: string;
  Icon: LucideIcon;
}

const HOME_FEATURES: HomeFeatureItem[] = [
  { id: 'templates', label: 'Beautiful Templates', Icon: Stamp },
  { id: 'personalized', label: 'Personalized Design', Icon: Feather },
  { id: 'shareable', label: 'Shareable Letters', Icon: Mail },
  { id: 'animations', label: 'Surprise Animations', Icon: Gift },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface FeatureItemCardProps {
  item: HomeFeatureItem;
  index: number;
  isVisible: boolean;
  prefersReducedMotion: boolean;
}

const FeatureItemCard: React.FC<FeatureItemCardProps> = ({
  item,
  index,
  isVisible,
  prefersReducedMotion,
}) => {
  const { Icon, label } = item;
  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.45,
        delay: prefersReducedMotion ? 0 : 0.08 + index * 0.09,
        ease: EASE_OUT,
      }}
      className="group flex flex-col items-center justify-center gap-2 px-3 py-2 text-center rounded-xl transition-transform duration-200 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A86A]/55 bg-[#FFF9EC]/85 text-[#76242B] shadow-[0_2px_8px_rgba(60,51,37,0.06)] transition-all duration-200 group-hover:scale-110 group-hover:-rotate-3 group-hover:border-[#C9A86A] group-hover:shadow-[0_6px_14px_rgba(118,36,43,0.14)] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0"
        aria-hidden="true"
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.65} />
      </span>
      <span className="font-display text-[14px] sm:text-[15px] font-medium text-[#3C3325] leading-snug transition-colors duration-200 group-hover:text-[#76242B]">
        {label}
      </span>
    </motion.div>
  );
};

const FeatureStrip: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = React.useState(
    () => prefersReducedMotion || typeof IntersectionObserver !== 'function'
  );

  React.useEffect(() => {
    if (prefersReducedMotion || typeof IntersectionObserver !== 'function') {
      setHasEntered(true);
      return undefined;
    }

    const el = containerRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-label="Aesthetic Letters highlights"
      className="w-full max-w-[740px] mx-auto mt-10 sm:mt-12"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 items-center gap-y-4 sm:gap-y-0">
        {HOME_FEATURES.map((item, idx) => (
          <div key={item.id} className="relative flex items-center justify-center">
            {idx > 0 && (
              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { opacity: 0, scaleY: 0 }}
                animate={hasEntered ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.4,
                  delay: prefersReducedMotion ? 0 : 0.14 + idx * 0.09,
                  ease: EASE_OUT,
                }}
                className="hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 h-9 w-px bg-[#C9A86A]/45 origin-center"
              />
            )}
            <FeatureItemCard
              item={item}
              index={idx}
              isVisible={hasEntered}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureStrip;
