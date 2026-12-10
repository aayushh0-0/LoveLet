import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Music,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import type {
  EnvironmentalEffect,
  LetterElement,
  LetterElementStyle,
  LetterPage,
  PublicLetterView,
} from '@letters/shared';
import Envelope from '../components/Envelope';
import FallingParticles from '../components/FallingParticles';
import {
  resolveFontOption,
  resolveStationerySheetUrl,
  toRomanNumeral,
} from '../components/editor/editorOptions';
import { renderFormattedLetterText } from '../components/editor/formatLetterText';
import { StickerArtworkLayer } from '../components/editor/StickerCanvasLayer';
import GoldenStardustCanvas from '../components/ui/GoldenStardustCanvas';
import WaxSeal from '../components/ui/WaxSeal';
import { useReducedMotion } from '../hooks/useMedia';
import { ApiRequestError, publicLettersApi } from '../lib/api';

type RecipientViewState = 'loading' | 'unavailable' | 'rate-limited' | 'server-error' | 'ready';

const EFFECT_PARTICLE_MAP: Record<EnvironmentalEffect, ('maple' | 'blossom')[]> = {
  petals: ['blossom'],
  maple: ['maple'],
  both: ['maple', 'blossom'],
  none: ['maple', 'blossom'],
};

const FONT_SIZE_CLASSES: Record<NonNullable<LetterElementStyle['fontSize']>, string> = {
  sm: '!text-[15px] sm:!text-[16px]',
  md: '',
  lg: '!text-[21px] sm:!text-[23px]',
  xl: '!text-[24px] sm:!text-[26px]',
};

const TEXT_ALIGN_CLASSES: Record<NonNullable<LetterElementStyle['textAlign']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

function isSafeAssetUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderPageElement(element: LetterElement) {
  if (element.type === 'text') {
    const fontOption = resolveFontOption(element.styleConfig.fontFamily ?? 'body');
    const sizeClass = FONT_SIZE_CLASSES[element.styleConfig.fontSize ?? 'md'];
    const alignClass = TEXT_ALIGN_CLASSES[element.styleConfig.textAlign ?? 'left'];
    return (
      <div
        key={element.id}
        className={`${fontOption.sheetTextClass} ${sizeClass} ${alignClass} text-pretty whitespace-pre-line break-words [overflow-wrap:anywhere] leading-relaxed ${
          element.styleConfig.italic ? 'italic' : ''
        }`}
        style={{ color: element.styleConfig.color ?? '#493126' }}
      >
        {renderFormattedLetterText(element.content.text ?? '')}
      </div>
    );
  }

  if (element.type === 'photo' && isSafeAssetUrl(element.content.url)) {
    return (
      <figure
        key={element.id}
        className="my-5 mx-auto max-w-sm rounded-lg border border-[#C5A16A]/65 bg-[#FFFDF7] p-2.5 shadow-sm"
      >
        <img
          src={element.content.url}
          alt={element.content.caption || 'Attached keepsake photograph'}
          className="w-full h-auto rounded object-cover"
          loading="lazy"
        />
        {element.content.caption && (
          <figcaption className="mt-2 text-center font-lora text-xs italic text-[#6E5C3E]">
            {element.content.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (element.type === 'audio' && isSafeAssetUrl(element.content.url)) {
    return (
      <div
        key={element.id}
        className="my-4 rounded-xl border border-[#C5A16A]/55 bg-[#F5E9D5]/80 p-3 flex flex-col gap-1.5"
      >
        {element.content.caption && (
          <span className="font-label text-xs font-semibold text-[#3C3325]">
            {element.content.caption}
          </span>
        )}
        <audio controls src={element.content.url} className="w-full h-9" />
      </div>
    );
  }

  return null;
}

const RecipientLetterPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const prefersReducedMotion = useReducedMotion();

  const [hasUnsealed, setHasUnsealed] = React.useState(false);
  const [showFullSheet, setShowFullSheet] = React.useState(false);
  const [activePageIdx, setActivePageIdx] = React.useState(0);
  const [retryAfterRemaining, setRetryAfterRemaining] = React.useState(0);
  const revealTimerRef = React.useRef<number | null>(null);
  const sheetRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setHasUnsealed(false);
    setShowFullSheet(false);
    setActivePageIdx(0);
    setRetryAfterRemaining(0);
  }, [token]);

  const trimmedToken = token?.trim() ?? '';

  const letterQuery = useQuery<PublicLetterView>({
    queryKey: ['public-letter', trimmedToken],
    queryFn: () => publicLettersApi.getByToken(trimmedToken),
    enabled: trimmedToken.length > 0,
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // Track Retry-After cooldown when HTTP 429 occurs so retries respect server guidance
  React.useEffect(() => {
    const err = letterQuery.error;
    if (
      letterQuery.isError &&
      err instanceof ApiRequestError &&
      err.status === 429 &&
      err.retryAfterSeconds &&
      err.retryAfterSeconds > 0
    ) {
      setRetryAfterRemaining(err.retryAfterSeconds);
    } else if (!letterQuery.isError) {
      setRetryAfterRemaining(0);
    }
  }, [letterQuery.isError, letterQuery.error]);

  React.useEffect(() => {
    if (retryAfterRemaining <= 0) return undefined;
    const timer = window.setInterval(() => {
      setRetryAfterRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryAfterRemaining]);

  const viewState: RecipientViewState = React.useMemo(() => {
    if (!trimmedToken) {
      return 'unavailable';
    }
    if (letterQuery.isLoading || (letterQuery.isFetching && letterQuery.isError)) {
      return 'loading';
    }
    if (letterQuery.isError) {
      const err = letterQuery.error;
      if (err instanceof ApiRequestError) {
        if (err.status === 429) return 'rate-limited';
        if (err.status === 400 || err.status === 404) return 'unavailable';
      }
      return 'server-error';
    }
    if (letterQuery.isSuccess && letterQuery.data) {
      return 'ready';
    }
    return 'loading';
  }, [
    trimmedToken,
    letterQuery.isLoading,
    letterQuery.isFetching,
    letterQuery.isError,
    letterQuery.error,
    letterQuery.isSuccess,
    letterQuery.data,
  ]);

  const letter = viewState === 'ready' ? letterQuery.data : undefined;

  const sortedPages = React.useMemo<LetterPage[]>(() => {
    if (!letter?.pages || letter.pages.length === 0) return [];
    return [...letter.pages].sort((a, b) => a.orderIndex - b.orderIndex);
  }, [letter?.pages]);

  const activePage = sortedPages[activePageIdx] ?? sortedPages[0];

  const combinedText = React.useMemo(() => {
    return sortedPages
      .flatMap((page) =>
        [...page.elements]
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .filter((el) => el.type === 'text' && el.content.text?.trim())
          .map((el) => el.content.text!.trim())
      )
      .filter(Boolean)
      .join('\n\n');
  }, [sortedPages]);

  const handleEnvelopeOpened = React.useCallback(() => {
    setHasUnsealed(true);
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = window.setTimeout(
      () => {
        revealTimerRef.current = null;
        setShowFullSheet(true);
      },
      prefersReducedMotion ? 50 : 450
    );
  }, [prefersReducedMotion]);

  const handleFoldBackToEnvelope = () => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setShowFullSheet(false);
    setHasUnsealed(false);
  };

  const handleSelectPage = (nextIndex: number) => {
    setActivePageIdx(nextIndex);
    if (sheetRef.current && typeof sheetRef.current.scrollIntoView === 'function') {
      sheetRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const publishedDateLabel = React.useMemo(() => {
    if (!letter?.publishedAt) return '';
    try {
      return new Date(letter.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  }, [letter?.publishedAt]);

  const activeEffect = letter?.environmentalEffect ?? 'both';
  const showAmbientParticles = viewState === 'ready' && activeEffect !== 'none';

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F5E9D5] px-3 py-5 sm:px-8 sm:py-12 flex flex-col justify-between">
      {/* Ambient Parchment Desk Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-50"
        style={{
          backgroundImage: 'url("/assets/homepage/ambient-parchment.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          mixBlendMode: 'multiply',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,246,208,0.45),rgba(232,216,190,0.72))]"
      />

      <GoldenStardustCanvas tone="parchment" density="subtle" className="fixed inset-0 z-0" />

      {showAmbientParticles && (
        <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-85">
          <FallingParticles
            particleTypes={EFFECT_PARTICLE_MAP[activeEffect]}
            density={0.85}
            animationSpeed={0.9}
            includeSparkles
          />
        </div>
      )}

      {/* Subtle Brand Attribution Header */}
      <header className="relative z-10 mx-auto w-full max-w-[920px] flex flex-wrap items-center justify-between gap-2.5 pb-4 sm:pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#C9A86A]/55 bg-[#FFF6D0]/85 px-3.5 sm:px-4 py-1.5 shadow-sm hover:bg-[#FFFDF7] transition-colors"
        >
          <span className="font-script text-lg sm:text-xl text-[#76242B] font-semibold">
            LoveLet
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#C9A86A]" aria-hidden="true" />
        </Link>

        {letter && showFullSheet && (
          <button
            type="button"
            onClick={handleFoldBackToEnvelope}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A86A]/65 bg-[#FFFDF7]/90 px-3.5 sm:px-4 py-1.5 font-label text-xs font-bold text-[#3C3325] shadow-sm hover:bg-[#FFF6D0] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#76242B]" aria-hidden="true" />
            <span>Back to Envelope</span>
          </button>
        )}
      </header>

      {/* Main Content Area — strictly mutually exclusive state rendering */}
      <div className="relative z-10 mx-auto w-full max-w-[920px] flex-1 flex flex-col items-center justify-center">
        {viewState === 'loading' && (
          <div
            role="status"
            aria-label="Loading keepsake letter"
            className="collection-sheet max-w-md w-full rounded-[20px] border border-[#C9A86A]/65 p-3 sm:p-4"
          >
            <div className="rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/90 px-6 py-10 text-center flex flex-col items-center">
              <div
                className={`mb-4 h-16 w-16 flex items-center justify-center ${
                  prefersReducedMotion ? '' : 'animate-pulse'
                }`}
              >
                <WaxSeal variant="burgundy-feather" size={62} aria-hidden="true" />
              </div>
              <p className="font-headline italic text-2xl text-[#3C3325]">
                Preparing your sealed keepsake...
              </p>
              <p className="mt-1.5 font-lora text-sm text-[#6E5C3E]">
                Warming the parchment and resting the wax seal.
              </p>
            </div>
          </div>
        )}

        {viewState === 'unavailable' && (
          <motion.div
            role="alert"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.4 }}
            className="collection-sheet max-w-lg w-full rounded-[20px] border border-[#C9A86A]/70 p-3 sm:p-4"
          >
            <div className="rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/90 px-6 py-10 text-center">
              <div className="mx-auto mb-5 h-16 w-16 rounded-full border-2 border-[#76242B]/35 bg-[#FDF1F2] flex items-center justify-center text-[#76242B] font-headline text-2xl">
                ✦
              </div>
              <h1 className="font-headline italic text-3xl font-semibold text-[#76242B]">
                This keepsake link is unavailable
              </h1>
              <p className="mx-auto mt-2.5 max-w-md font-lora text-sm sm:text-base text-[#6E5C3E]">
                {letterQuery.error instanceof Error
                  ? letterQuery.error.message
                  : 'This letter may have been unpublished by its author, revoked, or the link may be incomplete.'}
              </p>
              <Link
                to="/"
                className="btn-forest-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-label text-xs sm:text-sm font-bold"
              >
                Explore LoveLet
              </Link>
            </div>
          </motion.div>
        )}

        {viewState === 'rate-limited' && (
          <motion.div
            role="alert"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.4 }}
            className="collection-sheet max-w-lg w-full rounded-[20px] border border-[#C9A86A]/70 p-3 sm:p-4"
          >
            <div className="rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/90 px-6 py-10 text-center">
              <div className="mx-auto mb-5 h-16 w-16 rounded-full border-2 border-[#C9A86A]/70 bg-[#F5E9D5] flex items-center justify-center text-[#76242B]">
                <Clock className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="font-headline italic text-3xl font-semibold text-[#3C3325]">
                Taking a quiet pause
              </h1>
              <p className="mx-auto mt-2.5 max-w-md font-lora text-sm sm:text-base text-[#6E5C3E]">
                Too many requests arrived right now. Your keepsake is safe — please wait a moment and try opening it again.
              </p>
              {retryAfterRemaining > 0 && (
                <p
                  data-testid="retry-after-countdown"
                  className="mt-2 font-label text-xs font-bold text-[#76242B]"
                >
                  Available to retry in {retryAfterRemaining}s
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={retryAfterRemaining > 0 || letterQuery.isFetching}
                  onClick={() => void letterQuery.refetch()}
                  className="btn-forest-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-label text-xs sm:text-sm font-bold disabled:opacity-50"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {retryAfterRemaining > 0
                      ? `Try Again (${retryAfterRemaining}s)`
                      : 'Try Again'}
                  </span>
                </button>
                <Link
                  to="/"
                  className="rounded-full border border-[#C9A86A]/65 bg-[#FFFDF7] px-5 py-2.5 font-label text-xs sm:text-sm font-bold text-[#3C3325] hover:bg-[#F5E9D5]"
                >
                  Return Home
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {viewState === 'server-error' && (
          <motion.div
            role="alert"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.4 }}
            className="collection-sheet max-w-lg w-full rounded-[20px] border border-[#C9A86A]/70 p-3 sm:p-4"
          >
            <div className="rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/90 px-6 py-10 text-center">
              <div className="mx-auto mb-5 h-16 w-16 rounded-full border-2 border-[#76242B]/35 bg-[#FDF1F2] flex items-center justify-center text-[#76242B]">
                <RefreshCw className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="font-headline italic text-3xl font-semibold text-[#76242B]">
                We couldn&apos;t open this keepsake yet
              </h1>
              <p className="mx-auto mt-2.5 max-w-md font-lora text-sm sm:text-base text-[#6E5C3E]">
                {letterQuery.error instanceof Error
                  ? letterQuery.error.message
                  : 'Something interrupted the connection while loading your letter.'}
              </p>
              <button
                type="button"
                disabled={letterQuery.isFetching}
                onClick={() => void letterQuery.refetch()}
                className="btn-forest-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-label text-xs sm:text-sm font-bold disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          </motion.div>
        )}

        {viewState === 'ready' && letter && (
          <AnimatePresence mode="wait">
            {!showFullSheet ? (
              <motion.section
                key="sealed-stage"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="collection-sheet w-full max-w-2xl rounded-[20px] border border-[#C9A86A]/75 p-2.5 sm:p-4 shadow-[0_28px_72px_rgba(34,10,14,0.28)]"
              >
                <div className="relative rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/85 px-4 py-6 sm:px-9 sm:py-8 text-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#C9A86A]/25"
                  />

                  <span className="font-label text-[10px] font-bold uppercase tracking-[0.26em] text-[#8F7648]">
                    A Handwritten Keepsake For You
                  </span>
                  <h1 className="mt-1 font-headline italic text-2xl sm:text-4xl font-semibold text-[#3C3325] break-words">
                    {letter.recipientName.trim()
                      ? `For ${letter.recipientName.trim()}`
                      : 'A Personal Letter'}
                  </h1>
                  <p className="mt-1.5 font-lora text-xs sm:text-sm text-[#6E5C3E]">
                    {hasUnsealed
                      ? 'Unfolding your parchment stationery...'
                      : 'Break the embossed burgundy wax seal below to open and read this keepsake.'}
                  </p>

                  <div className="py-2 sm:py-4">
                    <Envelope
                      recipientName={letter.recipientName}
                      letterTitle={letter.title}
                      message={combinedText}
                      closingSignature={letter.closingSignature}
                      templateId={letter.templateType}
                      envelopeColor={letter.envelopeConfig.envelopeColor}
                      waxSealColor={letter.envelopeConfig.waxSealColor}
                      hideOpenedCard
                      onLetterReveal={handleEnvelopeOpened}
                    />
                  </div>

                  <div className="mt-2 flex min-h-11 items-center justify-center">
                    {hasUnsealed && (
                      <button
                        type="button"
                        onClick={() => {
                          if (revealTimerRef.current !== null) {
                            window.clearTimeout(revealTimerRef.current);
                            revealTimerRef.current = null;
                          }
                          setShowFullSheet(true);
                        }}
                        className="btn-forest-primary rounded-full px-6 py-2 font-label text-xs font-bold"
                      >
                        Read Full Stationery Sheet
                      </button>
                    )}
                  </div>
                </div>
              </motion.section>
            ) : (
              <motion.section
                ref={sheetRef}
                key="full-letter-sheet"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[780px] flex flex-col gap-3.5 sm:gap-4"
              >
                {/* Multi-page Pagination & Attached Music */}
                {(sortedPages.length > 1 || isSafeAssetUrl(letter.musicUrl)) && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 rounded-2xl border border-[#C9A86A]/55 bg-[#FFF6E6]/95 px-3 sm:px-4 py-2 sm:py-2.5 shadow-sm">
                    {sortedPages.length > 1 ? (
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          aria-label="Previous sheet"
                          disabled={activePageIdx === 0}
                          onClick={() => handleSelectPage(Math.max(0, activePageIdx - 1))}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A86A]/60 bg-[#FFFDF8] text-[#3C3325] disabled:opacity-40"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <div className="flex flex-wrap gap-1.5">
                          {sortedPages.map((pg, idx) => (
                            <button
                              key={pg.id}
                              type="button"
                              onClick={() => handleSelectPage(idx)}
                              className={`rounded-full px-3 py-1 font-label text-xs font-bold transition-colors ${
                                idx === activePageIdx
                                  ? 'bg-[#76242B] text-[#FFF6D0]'
                                  : 'border border-[#C9A86A]/60 bg-[#FFFDF8] text-[#3C3325] hover:bg-[#F5E9D5]'
                              }`}
                            >
                              Sheet {toRomanNumeral(idx + 1)}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          aria-label="Next sheet"
                          disabled={activePageIdx >= sortedPages.length - 1}
                          onClick={() =>
                            handleSelectPage(Math.min(sortedPages.length - 1, activePageIdx + 1))
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A86A]/60 bg-[#FFFDF8] text-[#3C3325] disabled:opacity-40"
                        >
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <span className="font-label text-xs font-semibold text-[#6E5C3E]">
                        Sheet I
                      </span>
                    )}

                    {isSafeAssetUrl(letter.musicUrl) && (
                      <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
                        <Music className="h-4 w-4 shrink-0 text-[#76242B]" aria-hidden="true" />
                        <audio controls src={letter.musicUrl} className="h-8 w-full sm:w-[220px]" />
                      </div>
                    )}
                  </div>
                )}

                {/* Full Authored Parchment Stationery Sheet */}
                <article
                  data-template-theme={letter.templateType}
                  className={`letter-sheet-paper relative rounded-sm border border-[#C5A16A]/75 p-5 sm:p-10 md:p-14 min-h-[420px] sm:min-h-[620px] flex flex-col justify-between overflow-hidden shadow-[0_24px_56px_rgba(45,25,18,0.22)] ${
                    activePage?.backgroundConfig?.texture === 'paper-dots' ? 'paper-texture' : ''
                  }`}
                  style={{
                    backgroundColor: activePage?.backgroundConfig?.color || '#FFF4E2',
                    backgroundImage: `url("${resolveStationerySheetUrl(
                      activePage?.backgroundConfig?.color || '#FFF4E2'
                    )}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center top',
                    backgroundRepeat: 'no-repeat',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 sm:inset-3.5 border border-[#C5A16A]/45"
                  />

                  {activePage?.backgroundConfig?.botanicalTrim !== false && (
                    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                      <div className="absolute top-4 right-4 sm:top-7 sm:right-8 flex items-start">
                        <div className="relative -mr-4 sm:-mr-6 mt-1.5 sm:mt-3 flex flex-col items-end">
                          <img
                            src="/assets/editor/editor-burgundy-sprig.svg"
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="w-16 sm:w-36 h-auto opacity-85 -rotate-6 select-none"
                          />
                        </div>
                        <div className="relative w-12 h-12 sm:w-20 sm:h-20 shrink-0 rotate-2">
                          <img
                            src="/assets/editor/editor-stamp.svg"
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain select-none"
                          />
                        </div>
                      </div>
                      <img
                        src="/assets/editor/editor-lavender-bouquet.svg"
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="absolute bottom-10 sm:bottom-16 right-2 sm:right-6 w-16 sm:w-28 md:w-32 h-auto opacity-75 sm:opacity-90 select-none"
                      />
                      <img
                        src="/assets/editor/editor-torn-parchment.svg"
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="absolute bottom-0 left-0 w-32 sm:w-64 md:w-72 h-auto opacity-50 sm:opacity-65 select-none"
                      />
                    </div>
                  )}

                  <StickerArtworkLayer
                    elements={activePage?.elements ?? []}
                    layerFilter="behind-text"
                    readOnly
                  />

                  <div className="relative z-20 max-w-prose">
                    <div className="flex flex-wrap items-center gap-2 mb-4 sm:mb-6 pr-16 sm:pr-32">
                      {publishedDateLabel && (
                        <>
                          <span className="font-label text-[11px] sm:text-[12px] font-semibold tracking-widest text-[#493126]/70 uppercase">
                            {publishedDateLabel}
                          </span>
                          <span className="h-1 w-1 rounded-full bg-[#C5A16A]" aria-hidden="true" />
                        </>
                      )}
                      <span className="font-label text-[11px] sm:text-[12px] font-semibold tracking-wider text-[#493126]/75 uppercase">
                        Sheet {toRomanNumeral(activePageIdx + 1)}
                      </span>
                    </div>

                    {activePageIdx === 0 && (
                      <>
                        <h1 className="font-editor-serif text-[26px] sm:text-[40px] font-bold text-[#741B20] leading-tight text-balance mb-4 sm:mb-5 pr-16 sm:pr-40 break-words">
                          {letter.title.trim() || 'Untitled Letter'}
                        </h1>
                        <p className="font-script text-[24px] sm:text-[34px] text-[#2D5A27] mb-4 sm:mb-5 break-words">
                          Dearest {letter.recipientName.trim() || 'Friend'},{' '}
                          <span className="text-[#741B20] text-[19px] sm:text-[24px]" aria-hidden="true">
                            ♡
                          </span>
                        </p>
                      </>
                    )}

                    <div className="space-y-4 pr-0 sm:pr-24 pb-10 sm:pb-4">
                      {(activePage?.elements ?? [])
                        .slice()
                        .sort((a, b) => a.orderIndex - b.orderIndex)
                        .map((el) => renderPageElement(el))}
                    </div>
                  </div>

                  <footer className="relative z-20 mt-10 sm:mt-14 pt-5 sm:pt-6 border-t border-[#C5A16A]/45 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-script text-[24px] sm:text-[30px] text-[#741B20] break-words">
                        {letter.closingSignature?.trim() || 'With love'}
                      </p>
                      <p className="font-label text-[11px] font-medium text-[#493126]/70 mt-1">
                        Written on LoveLet
                      </p>
                    </div>

                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C5A16A]/50 bg-[#FFFDF8] text-[#741B20] shadow-sm"
                      aria-hidden="true"
                    >
                      <Heart className="h-4 w-4" strokeWidth={1.85} />
                    </span>
                  </footer>

                  {/* Placed Scrapbook Decorative Elements In Front of Text (clipped, read-only parity) */}
                  <StickerArtworkLayer
                    elements={activePage?.elements ?? []}
                    layerFilter="in-front-of-text"
                    readOnly
                  />
                </article>
              </motion.section>
            )}
          </AnimatePresence>
        )}
      </div>

      <footer className="relative z-10 mx-auto w-full max-w-[920px] pt-8 text-center">
        <p className="font-lora text-xs italic text-[#7B6947]">
          Crafted with care on{' '}
          <Link to="/" className="underline hover:text-[#76242B]">
            LoveLet
          </Link>
        </p>
      </footer>
    </div>
  );
};

export default RecipientLetterPage;
