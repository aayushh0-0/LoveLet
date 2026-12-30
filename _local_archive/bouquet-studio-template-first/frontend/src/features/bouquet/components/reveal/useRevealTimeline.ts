import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import * as React from 'react';
import { beatFromTime, CARD_SEQUENCE_SECONDS, REVEAL_BEATS, type BouquetRevealPhase } from './revealSequence';

gsap.registerPlugin(useGSAP);

const EASE_OUT = 'power3.out';
const EASE_IN_OUT = 'power2.inOut';

function movingLayers(root: HTMLElement | null) {
  return root ? Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-layer], .reveal-bouquet, .reveal-offer')) : [];
}

function setWillChange(root: HTMLElement | null, on: boolean) {
  movingLayers(root).forEach((node) => {
    node.style.willChange = on ? 'transform, opacity' : 'auto';
  });
}

function existing(target: gsap.TweenTarget | null | undefined): target is gsap.TweenTarget {
  if (!target) return false;
  if (target instanceof NodeList || Array.isArray(target)) return target.length > 0;
  return true;
}

function setIfPresent(target: gsap.TweenTarget | null | undefined, vars: gsap.TweenVars) {
  if (!existing(target)) return;
  if (Array.isArray(target)) {
    const nodes = target.filter(Boolean);
    if (nodes.length === 0) return;
    gsap.set(nodes, vars);
    return;
  }
  gsap.set(target, vars);
}

function toIfPresent(
  timeline: gsap.core.Timeline,
  target: gsap.TweenTarget | null | undefined,
  vars: gsap.TweenVars,
  position?: gsap.Position
) {
  if (!existing(target)) return;
  if (Array.isArray(target)) {
    const nodes = target.filter(Boolean);
    if (nodes.length === 0) return;
    timeline.to(nodes, vars, position);
    return;
  }
  timeline.to(target, vars, position);
}

function resetOffer(root: HTMLElement) {
  const layers = root.querySelectorAll<HTMLElement>('[data-reveal-layer]');
  layers.forEach((layer) => {
    gsap.set(layer, { clearProps: 'transform,opacity,visibility' });
  });
  const bouquet = root.querySelector<HTMLElement>('.reveal-offer');
  if (bouquet) gsap.set(bouquet, { clearProps: 'transform,opacity' });
}

export function useRevealTimeline({
  rootRef,
  enabled,
  reducedMotion,
  replayKey,
  paused,
  onPhase,
}: {
  rootRef: React.RefObject<HTMLElement | null>;
  enabled: boolean;
  reducedMotion: boolean;
  replayKey: number;
  paused: boolean;
  onPhase: (phase: BouquetRevealPhase) => void;
}) {
  const timelineRef = React.useRef<gsap.core.Timeline | null>(null);
  const cardTimelineRef = React.useRef<gsap.core.Timeline | null>(null);
  const busyRef = React.useRef(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      timelineRef.current?.kill();
      cardTimelineRef.current?.kill();
      timelineRef.current = null;
      cardTimelineRef.current = null;
      busyRef.current = false;

      if (!root) return undefined;

      if (reducedMotion || !enabled) {
        resetOffer(root);
        setWillChange(root, false);
        setIfPresent(root.querySelectorAll('[data-reveal-layer]'), { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 });
        setIfPresent(root.querySelector('.reveal-offer'), { scale: 1, opacity: 1 });
        setIfPresent(root.querySelector('.reveal-stage-veil'), { opacity: 0 });
        onPhase(reducedMotion ? 'complete' : 'atmosphere');
        return undefined;
      }

      resetOffer(root);
      setWillChange(root, true);
      onPhase('atmosphere');

      const blooms = root.querySelectorAll<HTMLElement>('[data-reveal-layer="bloom"]');
      const stems = root.querySelector<HTMLElement>('[data-reveal-layer="stems"]');
      const wrapBack = root.querySelector<HTMLElement>('[data-reveal-layer="wrap-back"]');
      const wrapLeft = root.querySelector<HTMLElement>('[data-reveal-layer="wrap-left"]');
      const wrapRight = root.querySelector<HTMLElement>('[data-reveal-layer="wrap-right"]');
      const wrapFront = root.querySelector<HTMLElement>('[data-reveal-layer="wrap-front"]');
      const ribbon = root.querySelector<HTMLElement>('[data-reveal-layer="ribbon-band"]');
      const bow = root.querySelector<HTMLElement>('[data-reveal-layer="ribbon-bow"]');
      const envelope = root.querySelector<HTMLElement>('[data-reveal-layer="envelope"]');
      const offer = root.querySelector<HTMLElement>('.reveal-offer');
      const veil = root.querySelector<HTMLElement>('.reveal-stage-veil');
      const dim = root.querySelector<HTMLElement>('.reveal-offer-dim');

      setIfPresent([stems, wrapBack, wrapLeft, wrapRight, wrapFront, ribbon, bow, envelope], { opacity: 0 });
      setIfPresent(blooms, { opacity: 0, y: 26, scale: 0.88 });
      setIfPresent(stems, { y: 18 });
      setIfPresent(wrapBack, { y: 42 });
      setIfPresent(wrapLeft, { x: -28, rotate: -7 });
      setIfPresent(wrapRight, { x: 28, rotate: 7 });
      setIfPresent(wrapFront, { y: 22 });
      setIfPresent(ribbon, { scaleX: 0.18, transformOrigin: '50% 50%' });
      setIfPresent(bow, { y: -8, scale: 0.72 });
      setIfPresent(envelope, { y: 12, scale: 0.9 });
      setIfPresent(offer, { scale: 1, opacity: 1 });
      setIfPresent(veil, { opacity: 0 });
      setIfPresent(dim, { opacity: 0 });
      setIfPresent(root.querySelector('.reveal-atmosphere'), { opacity: 0 });

      const timeline = gsap.timeline({
        paused: true,
        defaults: { ease: EASE_OUT },
        onUpdate: () => onPhase(beatFromTime(timeline.time())),
        onComplete: () => {
          setWillChange(root, false);
          onPhase('invite');
        },
      });

      timeline.addLabel('stage', REVEAL_BEATS.stage);
      toIfPresent(timeline, root.querySelector('.reveal-atmosphere'), { opacity: 1, duration: 1 }, 'stage');
      toIfPresent(timeline, veil, { opacity: 0, duration: 1 }, 'stage');

      timeline.addLabel('flowers', REVEAL_BEATS.flowers);
      toIfPresent(timeline, stems, { opacity: 1, y: 0, duration: 1.1 }, 'flowers');
      blooms.forEach((bloom, index) => {
        const start = REVEAL_BEATS.flowers + index * 0.28;
        timeline.to(bloom, { opacity: 1, y: 0, scale: 1, duration: 0.9 }, start);
      });

      timeline.addLabel('wrap', REVEAL_BEATS.wrap);
      toIfPresent(timeline, wrapBack, { opacity: 1, y: 0, duration: 0.95, ease: EASE_IN_OUT }, 'wrap');
      toIfPresent(timeline, wrapLeft, { opacity: 1, x: 0, rotate: 0, duration: 0.85, ease: EASE_IN_OUT }, 'wrap+=0.28');
      toIfPresent(timeline, wrapRight, { opacity: 1, x: 0, rotate: 0, duration: 0.85, ease: EASE_IN_OUT }, 'wrap+=0.34');
      toIfPresent(timeline, wrapFront, { opacity: 1, y: 0, duration: 0.8 }, 'wrap+=0.78');

      timeline.addLabel('ribbon', REVEAL_BEATS.ribbon);
      toIfPresent(timeline, ribbon, { opacity: 1, scaleX: 1, duration: 0.7, ease: EASE_IN_OUT }, 'ribbon');
      toIfPresent(timeline, bow, { opacity: 1, y: 0, scale: 1, duration: 0.7 }, 'ribbon+=0.42');

      timeline.addLabel('offer', REVEAL_BEATS.offer);
      toIfPresent(timeline, offer, { scale: 1.1, duration: 1.35, ease: EASE_IN_OUT }, 'offer');
      toIfPresent(timeline, dim, { opacity: 0.42, duration: 1.35, ease: EASE_IN_OUT }, 'offer');

      timeline.addLabel('invite', REVEAL_BEATS.invite);
      toIfPresent(timeline, envelope, { opacity: 1, y: 0, scale: 1, duration: 0.55 }, 'invite');

      timelineRef.current = timeline;
      if (import.meta.env.MODE === 'test') timeline.pause(0);
      else timeline.play(0);

      return () => {
        timeline.kill();
        cardTimelineRef.current?.kill();
        setWillChange(root, false);
      };
    },
    { dependencies: [enabled, reducedMotion, replayKey], revertOnUpdate: true }
  );

  React.useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    if (paused || import.meta.env.MODE === 'test') timeline.pause();
    else if (timeline.progress() < 1) timeline.play();
  }, [paused]);

  React.useEffect(() => {
    const onVisibility = () => {
      const timeline = timelineRef.current;
      if (!timeline) return;
      if (document.hidden) timeline.pause();
      else if (!paused && import.meta.env.MODE !== 'test' && timeline.progress() < 1) timeline.play();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [paused]);

  const skip = React.useCallback(() => {
    const root = rootRef.current;
    const timeline = timelineRef.current;
    cardTimelineRef.current?.kill();
    busyRef.current = false;
    if (timeline) {
      timeline.progress(1).pause();
    } else if (root) {
      resetOffer(root);
    }
    if (root) {
      setIfPresent(root.querySelectorAll('[data-reveal-layer]'), { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, scaleX: 1 });
      setIfPresent(root.querySelector('.reveal-offer'), { scale: 1.1 });
      setIfPresent(root.querySelector('.reveal-offer-dim'), { opacity: 0.42 });
      setIfPresent(root.querySelector('.reveal-atmosphere'), { opacity: 1 });
      setWillChange(root, false);
    }
    onPhase('invite');
  }, [onPhase, rootRef]);

  const openCard = React.useCallback(() => {
    const root = rootRef.current;
    if (!root || busyRef.current) return;
    busyRef.current = true;
    onPhase('card');

    if (reducedMotion) {
      setIfPresent(root.querySelector('.reveal-card-stage'), { opacity: 1 });
      busyRef.current = false;
      onPhase('complete');
      return;
    }

    const envelope = root.querySelector<HTMLElement>('[data-reveal-layer="envelope"]');
    const flap = root.querySelector<HTMLElement>('[data-reveal-layer="flap"]');
    const pocketCard = root.querySelector<HTMLElement>('.reveal-envelope .reveal-card');
    const stage = root.querySelector<HTMLElement>('.reveal-card-stage');
    const bouquet = root.querySelector<HTMLElement>('.reveal-offer');
    setWillChange(root, true);

    const cardTl = gsap.timeline({
      defaults: { ease: EASE_OUT },
      onComplete: () => {
        setWillChange(root, false);
        busyRef.current = false;
        onPhase('complete');
      },
    });
    cardTl.addLabel('lift', 0);
    toIfPresent(cardTl, envelope, { y: -36, scale: 1.18, duration: 0.55 }, 'lift');
    toIfPresent(cardTl, flap, { rotateX: -168, duration: 0.55, ease: EASE_IN_OUT, transformPerspective: 720 }, 'lift+=0.35');
    toIfPresent(cardTl, pocketCard, { y: -46, duration: 0.55, ease: EASE_IN_OUT }, 'lift+=0.7');
    toIfPresent(cardTl, stage, { opacity: 1, duration: 0.2 }, 'lift+=1.15');
    const frontCard = stage?.querySelector('.reveal-card') ?? stage;
    if (frontCard) {
      cardTl.fromTo(
        frontCard,
        { y: 28, scale: 0.72, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.7 },
        'lift+=1.15'
      );
    }
    toIfPresent(cardTl, bouquet, { opacity: 0.38, duration: 0.6, ease: EASE_IN_OUT }, 'lift+=1.2');
    toIfPresent(cardTl, envelope, { y: 48, opacity: 0, duration: 0.55 }, 'lift+=1.45');
    cardTl.duration(CARD_SEQUENCE_SECONDS);
    cardTimelineRef.current = cardTl;
  }, [onPhase, reducedMotion, rootRef]);

  const closeCard = React.useCallback(() => {
    const root = rootRef.current;
    cardTimelineRef.current?.kill();
    busyRef.current = false;
    if (root) {
      setIfPresent(root.querySelector('.reveal-offer'), { opacity: 1 });
      setIfPresent(root.querySelector('[data-reveal-layer="envelope"]'), { opacity: 1, y: 0, scale: 1 });
      setIfPresent(root.querySelector('[data-reveal-layer="flap"]'), { rotateX: 0 });
      setIfPresent(root.querySelector('.reveal-envelope .reveal-card'), { y: 0 });
    }
    onPhase('invite');
  }, [onPhase, rootRef]);

  return { skip, openCard, closeCard, busyRef };
}
