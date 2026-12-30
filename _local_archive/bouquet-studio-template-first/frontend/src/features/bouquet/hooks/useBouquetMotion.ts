import * as React from 'react';
import { useReducedMotion } from '../../../hooks/useMedia';
import type { BouquetMotionLevel } from '../data/templates/motion';

function isCompactDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const narrow = window.innerWidth < 768;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? 8 : 8;
  const memory = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory : undefined;
  return narrow || cores <= 4 || (typeof memory === 'number' && memory <= 4);
}

export function useBouquetMotion(level: BouquetMotionLevel, paused: boolean) {
  const prefersReducedMotion = useReducedMotion();
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [inView, setInView] = React.useState(true);
  const [tabHidden, setTabHidden] = React.useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [compact, setCompact] = React.useState(false);

  const setRoot = React.useCallback((element: HTMLElement | null) => {
    setNode(element);
  }, []);

  React.useEffect(() => {
    setCompact(isCompactDevice());
    const onResize = () => setCompact(isCompactDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  React.useEffect(() => {
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting && (entry.intersectionRatio ?? 0) > 0.12)),
      { threshold: [0, 0.12, 0.4] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  React.useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const motionOff = prefersReducedMotion || paused || !inView || tabHidden;
  const idle = !motionOff && level !== 'minimal';
  const entrance = !prefersReducedMotion && !paused;
  const particles = !motionOff && level === 'full' && !compact;
  const drift = !motionOff && (level === 'full' || level === 'gentle') && !compact;

  return {
    setRoot,
    prefersReducedMotion,
    motionOff,
    idle,
    entrance,
    particles,
    drift,
    compact,
    level,
  };
}
