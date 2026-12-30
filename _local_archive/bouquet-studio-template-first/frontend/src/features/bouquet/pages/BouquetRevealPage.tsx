import * as React from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useReducedMotion } from '../../../hooks/useMedia';
import BouquetLoadingScreen from '../components/BouquetLoadingScreen';
import { preloadRevealAssets } from '../components/reveal/preloadRevealAssets';
import RevealBouquetLayers from '../components/reveal/RevealBouquetLayers';
import RevealGiftCard from '../components/reveal/RevealGiftCard';
import type { BouquetRevealPhase } from '../components/reveal/revealSequence';
import { useRevealTimeline } from '../components/reveal/useRevealTimeline';
import BouquetComposition from '../components/studio/BouquetComposition';
import PauseMotionButton from '../components/template/PauseMotionButton';
import { getBouquetTemplate, resolveTemplateDesign } from '../data/templates/registry';
import { useBouquetHydration } from '../hooks/useBouquetHydration';
import { useCompositionSize } from '../hooks/useCompositionSize';
import { useBouquetStore } from '../store/bouquetStore';
import '../styles/studio.css';
import '../styles/reveal.css';
import '../styles/templateStudio.css';
import '../styles/revealGift.css';

const BouquetRevealPage: React.FC = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useBouquetHydration();
  const clearPersistedDraft = useBouquetStore((state) => state.clearPersistedDraft);
  const activeTemplateId = useBouquetStore((state) => state.activeTemplateId);
  const designs = useBouquetStore((state) => state.designs);
  const legacyDraft = useBouquetStore((state) => state.legacyDraft);
  const flowers = useBouquetStore((state) => state.flowers);
  const decorations = useBouquetStore((state) => state.decorations);
  const wrappingId = useBouquetStore((state) => state.wrappingId);
  const ribbonStyleId = useBouquetStore((state) => state.ribbonStyleId);
  const ribbonFinish = useBouquetStore((state) => state.ribbonFinish);
  const bowStyle = useBouquetStore((state) => state.bowStyle);
  const ribbonColor = useBouquetStore((state) => state.ribbonColor);
  const ribbonWidth = useBouquetStore((state) => state.ribbonWidth);
  const recipientName = useBouquetStore((state) => state.recipientName);
  const senderName = useBouquetStore((state) => state.senderName);
  const message = useBouquetStore((state) => state.message);

  const hasTemplate = Boolean(activeTemplateId);
  const hasLegacy = Boolean((legacyDraft && flowers.length > 0) || (!activeTemplateId && flowers.length > 0));
  const hasDraft = hasTemplate || hasLegacy;

  const [phase, setPhase] = React.useState<BouquetRevealPhase>(prefersReducedMotion ? 'complete' : 'atmosphere');
  const [replayKey, setReplayKey] = React.useState(0);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [assetsReady, setAssetsReady] = React.useState(false);
  const [cardOpen, setCardOpen] = React.useState(prefersReducedMotion);
  const [cardSeen, setCardSeen] = React.useState(prefersReducedMotion);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const pageRef = React.useRef<HTMLElement>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  useCompositionSize(stageRef, 'reveal');

  const reactId = React.useId().replace(/:/g, '');
  const template = activeTemplateId ? getBouquetTemplate(activeTemplateId) : null;
  const design = template ? resolveTemplateDesign(template, designs[template.id]) : null;

  React.useEffect(() => {
    let cancelled = false;
    preloadRevealAssets().then(() => {
      if (!cancelled) setAssetsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    setCardOpen(prefersReducedMotion);
    setCardSeen(prefersReducedMotion);
    setPhase(prefersReducedMotion ? 'complete' : 'atmosphere');
  }, [prefersReducedMotion, replayKey]);

  const handlePhase = React.useCallback((next: BouquetRevealPhase) => {
    setPhase((current) => (current === next ? current : next));
  }, []);

  const timeline = useRevealTimeline({
    rootRef: pageRef,
    enabled: hydrated && hasDraft && assetsReady && !prefersReducedMotion,
    reducedMotion: prefersReducedMotion,
    replayKey,
    paused,
    onPhase: handlePhase,
  });

  React.useEffect(() => {
    if (!confirmOpen) return undefined;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>('button, a[href]');
    focusable?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmOpen(false);
      }
      if (event.key !== 'Tab' || !focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [confirmOpen]);

  const pendingCardOpen = React.useRef(false);

  React.useEffect(() => {
    if (!cardOpen || !pendingCardOpen.current) return;
    pendingCardOpen.current = false;
    timeline.openCard();
  }, [cardOpen, timeline]);

  if (!hydrated) return <BouquetLoadingScreen />;
  if (!hasDraft) return <Navigate to="/bouquet/studio" replace />;

  const startNewBouquet = () => {
    clearPersistedDraft();
    setConfirmOpen(false);
    navigate('/bouquet/studio');
  };

  const skipReveal = () => {
    if (phase === 'invite' || phase === 'card' || phase === 'complete') return;
    timeline.skip();
    setCardOpen(false);
  };

  const replayReveal = () => {
    setCardOpen(prefersReducedMotion);
    setPaused(false);
    setReplayKey((value) => value + 1);
  };

  const openCard = () => {
    if (cardOpen) return;
    pendingCardOpen.current = true;
    setCardSeen(true);
    setCardOpen(true);
  };

  const closeCard = () => {
    setCardOpen(false);
    timeline.closeCard();
  };

  return (
    <section
      ref={pageRef}
      className="bouquet-reveal template-reveal"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
      data-reveal-step={prefersReducedMotion ? 'complete' : phase}
      data-assets-ready={assetsReady ? 'true' : 'false'}
      data-testid="bouquet-reveal-stage"
    >
      <div className="bouquet-reveal-atmosphere reveal-atmosphere" aria-hidden="true" />
      <div className="reveal-stage-veil" aria-hidden="true" />

      <div className="bouquet-reveal-shell">
        <header className="bouquet-reveal-header">
          <h1 className="font-cormorant text-[34px] font-semibold leading-tight text-[#FFF1D6] sm:text-[44px]">
            Bouquet Reveal
          </h1>
          <p className="mt-2 max-w-xl font-headline text-[16px] leading-relaxed text-[#F3E9D5]">
            A finished bouquet, wrapped and ready to be given.
          </p>
        </header>

        <div className="bouquet-reveal-presentation">
          <div ref={stageRef} className="bouquet-reveal-stage">
            <div className="reveal-offer">
              {template && design && (
                <RevealBouquetLayers
                  templateId={template.id}
                  flowerColor={design.flowerColor}
                  wrappingId={design.wrappingId}
                  ribbonId={design.ribbonId}
                  uid={`rv${reactId}${replayKey}`}
                  title={`${template.name} reveal`}
                />
              )}
              {!template && legacyDraft && (
                <BouquetComposition
                  flowers={flowers}
                  decorations={decorations}
                  wrappingId={wrappingId}
                  ribbonStyleId={ribbonStyleId}
                  ribbonColor={ribbonColor}
                  ribbonFinish={ribbonFinish}
                  bowStyle={bowStyle}
                  ribbonWidth={ribbonWidth}
                  recipientName={recipientName}
                  senderName={senderName}
                  message={message}
                  selectedFlowerId={null}
                  selectedDecorationId={null}
                  reducedMotion
                  showCanvasGiftTag={false}
                />
              )}
              <RevealGiftCard
                recipientName={recipientName}
                senderName={senderName}
                message={message}
                open={cardOpen}
                reducedMotion={prefersReducedMotion}
                onOpen={openCard}
                onClose={closeCard}
              />
            </div>
            <div className="reveal-offer-dim" aria-hidden="true" />
          </div>
        </div>

        <div className="bouquet-reveal-actions">
          <Link
            to={template ? `/bouquet/studio/${template.id}` : '/bouquet/legacy'}
            className="template-customise-btn"
          >
            Edit Bouquet
          </Link>
          {!prefersReducedMotion && phase !== 'invite' && phase !== 'card' && phase !== 'complete' && (
            <button type="button" className="template-secondary-btn" onClick={skipReveal}>
              Skip
            </button>
          )}
          <button type="button" className="template-secondary-btn" onClick={replayReveal}>
            Replay Animation
          </button>
          {!cardOpen && cardSeen && (prefersReducedMotion || phase === 'invite' || phase === 'complete') && (
            <button type="button" className="template-secondary-btn" onClick={openCard}>
              Reopen card
            </button>
          )}
          {!prefersReducedMotion && (
            <PauseMotionButton paused={paused} onToggle={() => setPaused((value) => !value)} />
          )}
          <button type="button" className="template-secondary-btn" onClick={() => setConfirmOpen(true)}>
            Start a New Bouquet
          </button>
          <Link to="/gallery" className="template-legacy-link">
            Back to Gallery
          </Link>
        </div>
      </div>

      {confirmOpen && (
        <div className="bouquet-reveal-dialog-backdrop">
          <div
            ref={dialogRef}
            className="bouquet-reveal-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Start a new bouquet"
          >
            <h2 className="font-cormorant text-[24px] font-semibold text-[#FFF1D6]">Start a new bouquet?</h2>
            <p className="mt-2 font-headline text-[16px] leading-relaxed text-[#F3E9D5]">
              This will clear the current bouquet draft. Your letter drafts will stay as they are.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button type="button" className="template-secondary-btn" onClick={() => setConfirmOpen(false)}>
                Keep this bouquet
              </button>
              <button type="button" className="template-customise-btn" onClick={startNewBouquet}>
                Clear bouquet and start again
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default BouquetRevealPage;
