import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutGrid,
  List,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type {
  CloudLetter,
  CloudLetterSummary,
  CreateLetterInput,
  EnvironmentalEffect,
  TemplateId,
} from '@letters/shared';
import DeleteLetterModal from '../components/dashboard/DeleteLetterModal';
import EmptyArchiveEnvelope from '../components/dashboard/EmptyArchiveEnvelope';
import EnvelopeSkeletonGrid from '../components/dashboard/EnvelopeSkeletonGrid';
import MiniatureEnvelopeCard from '../components/dashboard/MiniatureEnvelopeCard';
import EnvelopeModal from '../components/editor/EnvelopeModal';
import ShareLetterModal from '../components/share/ShareLetterModal';
import GoldenStardustCanvas from '../components/ui/GoldenStardustCanvas';
import { useReducedMotion } from '../hooks/useMedia';
import { ApiRequestError, lettersApi } from '../lib/api';
import { resolveLetterDisplayStatus } from '../lib/shareLinks';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY } from '../stores/editor';

type StatusFilter = 'all' | 'draft' | 'published' | 'unpublished';
type ViewMode = 'grid' | 'list';

interface LocalDraftInfo {
  title: string;
  recipientName: string;
}

interface FeedbackState {
  tone: 'success' | 'error';
  message: string;
}

function readLocalDraftInfo(): LocalDraftInfo | null {
  try {
    const raw = window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      letterTitle?: string;
      recipientName?: string;
      pages?: Array<{ elements?: Array<{ content?: { text?: string } }> }>;
    };
    const hasText = Boolean(
      parsed.letterTitle?.trim() ||
        parsed.recipientName?.trim() ||
        parsed.pages?.some((page) =>
          page.elements?.some((el) => Boolean(el.content?.text?.trim()))
        )
    );
    if (!hasText) return null;
    return {
      title: parsed.letterTitle?.trim() || 'Untitled Local Draft',
      recipientName: parsed.recipientName?.trim() || '',
    };
  } catch {
    return null;
  }
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const prefersReducedMotion = useReducedMotion();
  const { user, signOut } = useAuthStore();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [openingLetterId, setOpeningLetterId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [previewLetter, setPreviewLetter] = useState<CloudLetter | null>(null);
  const [shareTarget, setShareTarget] = useState<CloudLetterSummary | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<CloudLetterSummary | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [isDraftBannerDismissed, setIsDraftBannerDismissed] = useState(false);

  const previewTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const activePreviewIdRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showFeedback = (next: FeedbackState) => {
    if (!isMountedRef.current) return;
    setFeedback(next);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      if (isMountedRef.current) {
        setFeedback(null);
      }
    }, 4500);
  };

  const localDraft = useMemo(() => readLocalDraftInfo(), []);

  const lettersQuery = useQuery({
    queryKey: ['letters'],
    queryFn: () => lettersApi.list(),
    staleTime: 30_000,
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => lettersApi.remove(id),
    onSuccess: (_res, deletedId) => {
      const removedTitle = deleteCandidate?.title;
      queryClient.setQueryData<CloudLetterSummary[]>(['letters'], (prev) =>
        prev ? prev.filter((item) => item.id !== deletedId) : []
      );
      setDeleteCandidate(null);
      showFeedback({
        tone: 'success',
        message: removedTitle
          ? `Removed "${removedTitle}" from your collection.`
          : 'Letter removed from your collection.',
      });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : 'Unable to delete this letter right now.';
      showFeedback({ tone: 'error', message: msg });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (summary: CloudLetterSummary) => {
      setDuplicatingId(summary.id);
      const fullLetter = await queryClient.fetchQuery({
        queryKey: ['letter', summary.id],
        queryFn: () => lettersApi.get(summary.id),
      });

      const payload: CreateLetterInput = {
        title: `${fullLetter.title || 'Untitled Letter'} (Copy)`,
        recipientName: fullLetter.recipientName,
        templateType: fullLetter.templateType,
        envelopeConfig: fullLetter.envelopeConfig,
        environmentalEffect: fullLetter.environmentalEffect,
        musicUrl: fullLetter.musicUrl,
        content: fullLetter.content,
        isAutoSave: false,
      };

      return lettersApi.create(payload);
    },
    onSuccess: (created) => {
      queryClient.setQueryData<CloudLetterSummary[]>(['letters'], (prev) => {
        const nextSummary: CloudLetterSummary = {
          id: created.id,
          ownerId: created.ownerId,
          title: created.title,
          recipientName: created.recipientName,
          templateType: created.templateType,
          status: created.status,
          version: created.version,
          lastAutoSavedAt: created.lastAutoSavedAt,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt,
        };
        return prev ? [nextSummary, ...prev] : [nextSummary];
      });
      showFeedback({
        tone: 'success',
        message: `Duplicated "${created.title}" into your collection.`,
      });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : 'Could not duplicate this letter right now.';
      showFeedback({ tone: 'error', message: msg });
    },
    onSettled: () => {
      if (isMountedRef.current) {
        setDuplicatingId(null);
      }
    },
  });

  const letters = lettersQuery.data ?? [];

  const publishMutation = useMutation({
    mutationFn: (letter: CloudLetterSummary) => lettersApi.publish(letter.id),
    onSuccess: (res) => {
      setShareError(null);
      const updatedSummary: CloudLetterSummary = {
        id: res.letter.id,
        ownerId: res.letter.ownerId,
        title: res.letter.title,
        recipientName: res.letter.recipientName,
        templateType: res.letter.templateType,
        status: res.letter.status,
        version: res.letter.version,
        lastAutoSavedAt: res.letter.lastAutoSavedAt,
        publishedAt: res.letter.publishedAt,
        shareToken: res.shareToken,
        createdAt: res.letter.createdAt,
        updatedAt: res.letter.updatedAt,
      };
      queryClient.setQueryData<CloudLetterSummary[]>(['letters'], (prev) =>
        prev ? prev.map((item) => (item.id === res.letter.id ? updatedSummary : item)) : [updatedSummary]
      );
      queryClient.setQueryData(['letter', res.letter.id], res.letter);
      setShareTarget((prev) => (prev && prev.id === res.letter.id ? updatedSummary : prev));
      setPreviewLetter((prev) => (prev && prev.id === res.letter.id ? res.letter : prev));
      showFeedback({
        tone: 'success',
        message: `Published "${res.letter.title || 'Untitled Keepsake'}" with a private share link.`,
      });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : 'Unable to publish this keepsake right now.';
      setShareError(msg);
      showFeedback({ tone: 'error', message: msg });
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: (letter: CloudLetterSummary) => lettersApi.unpublish(letter.id),
    onSuccess: (res) => {
      setShareError(null);
      const updatedSummary: CloudLetterSummary = {
        id: res.letter.id,
        ownerId: res.letter.ownerId,
        title: res.letter.title,
        recipientName: res.letter.recipientName,
        templateType: res.letter.templateType,
        status: res.letter.status,
        version: res.letter.version,
        lastAutoSavedAt: res.letter.lastAutoSavedAt,
        publishedAt: res.letter.publishedAt,
        shareToken: null,
        createdAt: res.letter.createdAt,
        updatedAt: res.letter.updatedAt,
      };
      queryClient.setQueryData<CloudLetterSummary[]>(['letters'], (prev) =>
        prev ? prev.map((item) => (item.id === res.letter.id ? updatedSummary : item)) : [updatedSummary]
      );
      queryClient.setQueryData(['letter', res.letter.id], res.letter);
      setShareTarget(null);
      setPreviewLetter((prev) => (prev && prev.id === res.letter.id ? res.letter : prev));
      showFeedback({
        tone: 'success',
        message: `Revoked public access for "${res.letter.title || 'Untitled Keepsake'}".`,
      });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : 'Unable to revoke this link right now.';
      setShareError(msg);
      showFeedback({ tone: 'error', message: msg });
    },
  });

  const counts = useMemo(() => {
    let draft = 0;
    let published = 0;
    let unpublished = 0;
    for (const item of letters) {
      const displayStatus = resolveLetterDisplayStatus(item);
      if (displayStatus === 'published') published += 1;
      else if (displayStatus === 'unpublished') unpublished += 1;
      else draft += 1;
    }
    return { all: letters.length, draft, published, unpublished };
  }, [letters]);

  const filteredLetters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return letters.filter((letter) => {
      if (statusFilter !== 'all' && resolveLetterDisplayStatus(letter) !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        letter.title.toLowerCase().includes(query) ||
        letter.recipientName.toLowerCase().includes(query)
      );
    });
  }, [letters, statusFilter, searchQuery]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const handleEdit = (letter: CloudLetterSummary) => {
    setOpenMenuId(null);
    navigate(`/create?letterId=${letter.id}`);
  };

  const handleOpenPreview = async (letter: CloudLetterSummary) => {
    setOpenMenuId(null);
    activePreviewIdRef.current = letter.id;
    setOpeningLetterId(letter.id);

    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }

    const animDelay = prefersReducedMotion
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          previewTimerRef.current = window.setTimeout(resolve, 340);
        });

    try {
      const [fullLetter] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: ['letter', letter.id],
          queryFn: () => lettersApi.get(letter.id),
        }),
        animDelay,
      ]);

      if (!isMountedRef.current || activePreviewIdRef.current !== letter.id) {
        return;
      }
      setOpeningLetterId(null);
      setPreviewLetter(fullLetter);
    } catch (err) {
      if (!isMountedRef.current) return;
      setOpeningLetterId(null);
      const msg =
        err instanceof Error ? err.message : 'Unable to open this letter preview.';
      showFeedback({ tone: 'error', message: msg });
    }
  };

  const handleDuplicate = (letter: CloudLetterSummary) => {
    setOpenMenuId(null);
    duplicateMutation.mutate(letter);
  };

  const handleRequestDelete = (letter: CloudLetterSummary) => {
    setOpenMenuId(null);
    setDeleteCandidate(letter);
  };

  const handleOpenShare = (letter: CloudLetterSummary) => {
    setOpenMenuId(null);
    setShareError(null);
    setShareTarget(letter);
  };

  const displayName =
    user?.fullName?.trim() || user?.email?.split('@')[0] || 'Author';
  const headingPossessive = `${displayName}'s Letters`;
  const userInitial = displayName.charAt(0).toUpperCase();

  const isAuthError =
    lettersQuery.error instanceof ApiRequestError && lettersQuery.error.status === 401;

  const previewText = useMemo(() => {
    if (!previewLetter) return '';
    return [...previewLetter.content.pages]
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .flatMap((page) =>
        [...page.elements]
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .filter((el) => el.type === 'text' && typeof el.content.text === 'string')
          .map((el) => el.content.text!.trim())
      )
      .filter(Boolean)
      .join('\n\n');
  }, [previewLetter]);

  const fadeTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F5E9D5] px-3 py-4 sm:px-8 sm:py-10">
      {/* Ambient Vintage Parchment Desk Background */}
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
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,246,208,0.45),rgba(232,216,190,0.68))]"
      />

      {/* Subtle Floating Golden Stardust */}
      <GoldenStardustCanvas
        tone="parchment"
        density="subtle"
        className="fixed inset-0 z-0"
      />

      {/* Subtle Edge Botanical Accents */}
      <img
        src="/assets/homepage/cherry-blossom-branch.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed -left-12 -top-10 z-0 hidden w-64 select-none opacity-25 mix-blend-multiply lg:block"
      />
      <img
        src="/assets/homepage/maple-leaf-burgundy.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-10 -right-10 z-0 hidden w-60 select-none opacity-20 mix-blend-multiply lg:block"
      />

      {/* Main Collection Parchment Sheet */}
      <motion.main
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={fadeTransition}
        className="collection-sheet relative z-10 mx-auto max-w-[1160px] rounded-[20px] p-2 sm:p-4"
      >
        {/* Double Antique Gold Inner Frame */}
        <div className="relative rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/70 px-3.5 py-5 sm:px-10 sm:py-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#C9A86A]/25"
          />

          {/* 1. Profile Header */}
          <motion.header
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
            }
            className="relative z-10 flex flex-col justify-between gap-5 border-b border-[#C9A86A]/35 pb-7 md:flex-row md:items-center"
          >
            <div className="flex items-center gap-4 sm:gap-5">
              {/* User Avatar / Monogram */}
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#C9A86A]/70 bg-[#F5E9D5] shadow-[0_4px_12px_rgba(60,51,37,0.12)] sm:h-16 sm:w-16">
                {user?.avatarUrl && !avatarLoadError ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    className="h-full w-full object-cover"
                    onError={() => setAvatarLoadError(true)}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#76242B] font-headline text-2xl font-semibold text-[#FFF6D0]">
                    {userInitial}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate font-headline text-2xl font-medium tracking-tight text-[#3C3325] sm:text-3xl">
                    {headingPossessive}
                  </h1>
                  {/* Delicate Antique Quill Accent */}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0 text-[#C9A86A]"
                  >
                    <path
                      d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 8 2 22M17.5 15H9"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                {user?.email && (
                  <p className="mt-0.5 truncate font-label text-xs font-medium text-[#7B6947] sm:text-sm">
                    {user.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/create?new=1"
                className="btn-forest-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-label text-sm font-bold tracking-wide"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create New Letter
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A86A]/55 bg-[#F5E9D5]/85 px-4 py-2.5 font-label text-xs font-bold text-[#6E5C3E] transition-colors hover:border-[#76242B]/40 hover:bg-[#FFFDF5] hover:text-[#76242B]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </motion.header>

          {/* 2. Collection Heading */}
          <motion.section
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }
            }
            className="relative z-10 pb-6 pt-8 text-center"
          >
            <div className="mx-auto flex max-w-md items-center justify-center gap-3">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A86A]/70" />
              <span className="font-label text-[10px] font-bold uppercase tracking-[0.26em] text-[#8F7648]">
                YOUR LITTLE COLLECTION
              </span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9A86A]/70" />
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-3 sm:gap-4">
              {/* Left Botanical Flourish */}
              <svg
                width="32"
                height="16"
                viewBox="0 0 32 16"
                fill="none"
                aria-hidden="true"
                className="text-[#C9A86A]"
              >
                <path
                  d="M30 8C23 8 18 5 14 2C11 6 6 8 2 8C6 8 11 10 14 14C18 11 23 8 30 8Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h2 className="font-headline text-3xl font-medium tracking-tight text-[#3C3325] sm:text-4xl">
                My Letters
              </h2>
              {/* Right Botanical Flourish */}
              <svg
                width="32"
                height="16"
                viewBox="0 0 32 16"
                fill="none"
                aria-hidden="true"
                className="scale-x-[-1] text-[#C9A86A]"
              >
                <path
                  d="M30 8C23 8 18 5 14 2C11 6 6 8 2 8C6 8 11 10 14 14C18 11 23 8 30 8Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className="mx-auto mt-2 max-w-lg font-lora text-sm italic text-[#6E5C3E]">
              A collection of your personal letters, drafts, and keepsakes.
            </p>
          </motion.section>

          {/* Unsaved Local Draft Banner (subtle, non-intrusive) */}
          {localDraft && !isDraftBannerDismissed && (
            <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A86A]/55 bg-[#F5E9D5]/80 px-4 py-2.5 text-sm text-[#3C3325]">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-[#76242B]" aria-hidden="true" />
                <span className="font-lora text-xs sm:text-sm">
                  Unfinished browser draft:{' '}
                  <strong className="font-semibold">{localDraft.title}</strong>
                  {localDraft.recipientName ? ` for ${localDraft.recipientName}` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/create"
                  className="rounded-full bg-[#2D5A27] px-3.5 py-1 font-label text-xs font-bold text-[#FFF6D0] transition-colors hover:bg-[#24481F]"
                >
                  Resume Draft
                </Link>
                <button
                  type="button"
                  aria-label="Dismiss local draft notice"
                  onClick={() => setIsDraftBannerDismissed(true)}
                  className="rounded-full p-1 text-[#7B6947] transition-colors hover:bg-[#EBD9BA] hover:text-[#3C3325]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Action Feedback Banner */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className={`relative z-10 mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm shadow-sm ${
                  feedback.tone === 'error'
                    ? 'border-[#76242B]/35 bg-[#FDF1F2] text-[#76242B]'
                    : 'border-[#2D5A27]/30 bg-[#EEF4E8] text-[#2D5A27]'
                }`}
              >
                <span className="font-label text-xs font-semibold sm:text-sm">
                  {feedback.message}
                </span>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setFeedback(null)}
                  className="rounded-full p-1 opacity-75 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3. Collection Toolbar: Filter Pills + Search + View Toggle */}
          <motion.section
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.42, delay: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            aria-label="Filter and search your letters"
            className="relative z-10 mb-8 flex flex-col gap-3 rounded-2xl border border-[#C9A86A]/35 bg-[#F5E9D5]/65 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Letters', count: counts.all },
                  { id: 'draft', label: 'Drafts', count: counts.draft },
                  { id: 'published', label: 'Published', count: counts.published },
                  { id: 'unpublished', label: 'Unpublished', count: counts.unpublished },
                ] as const
              ).map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-label text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#2D5A27] text-[#FFF6D0] shadow-sm'
                        : 'bg-[#FFFDF5]/70 text-[#6E5C3E] hover:bg-[#FFF6D0] hover:text-[#3C3325]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? 'bg-[#FFF6D0]/20 text-[#FFF6D0]'
                          : 'bg-[#C9A86A]/20 text-[#7B6947]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input & View Mode Toggle */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-60 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F7648]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your letters..."
                  aria-label="Search your letters"
                  className="w-full rounded-full border border-[#C9A86A]/45 bg-[#FFFDF5]/90 py-1.5 pl-8 pr-8 font-label text-xs text-[#3C3325] placeholder:text-[#9A855C] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#8F7648] hover:text-[#3C3325]"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="Collection view mode"
                className="flex shrink-0 items-center rounded-full border border-[#C9A86A]/40 bg-[#FFFDF5]/80 p-0.5"
              >
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`rounded-full p-1.5 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#2D5A27] text-[#FFF6D0]'
                      : 'text-[#7B6947] hover:text-[#3C3325]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                  className={`rounded-full p-1.5 transition-colors ${
                    viewMode === 'list'
                      ? 'bg-[#2D5A27] text-[#FFF6D0]'
                      : 'text-[#7B6947] hover:text-[#3C3325]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.section>

          {/* 4. Archive Content Area */}
          <div className="relative z-10 min-h-[280px]">
            {lettersQuery.isLoading && <EnvelopeSkeletonGrid viewMode={viewMode} />}

            {!lettersQuery.isLoading && lettersQuery.isError && (
              <div className="mx-auto max-w-lg rounded-2xl border border-[#76242B]/30 bg-[#FFFDF5]/90 p-8 text-center shadow-sm">
                <h3 className="font-headline text-2xl font-medium text-[#76242B]">
                  {isAuthError
                    ? 'Your session has expired'
                    : 'Unable to load your saved keepsakes'}
                </h3>
                <p className="mt-2 font-lora text-sm text-[#6E5C3E]">
                  {isAuthError
                    ? 'Please sign in again to access your personal collection.'
                    : lettersQuery.error instanceof Error
                      ? lettersQuery.error.message
                      : 'Something interrupted the connection to your keepsake archive.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => lettersQuery.refetch()}
                    className="btn-forest-primary inline-flex items-center gap-2 rounded-full px-5 py-2 font-label text-xs font-bold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </button>
                  {isAuthError && (
                    <Link
                      to="/login"
                      className="rounded-full border border-[#C9A86A]/60 bg-[#F5E9D5] px-5 py-2 font-label text-xs font-bold text-[#3C3325] hover:bg-[#FFF6D0]"
                    >
                      Sign In
                    </Link>
                  )}
                </div>
              </div>
            )}

            {!lettersQuery.isLoading &&
              !lettersQuery.isError &&
              letters.length === 0 && <EmptyArchiveEnvelope />}

            {!lettersQuery.isLoading &&
              !lettersQuery.isError &&
              letters.length > 0 &&
              filteredLetters.length === 0 && (
                <div className="mx-auto max-w-md rounded-2xl border border-[#C9A86A]/40 bg-[#FFFDF5]/75 px-6 py-10 text-center">
                  <p className="font-headline text-2xl text-[#3C3325]">
                    No keepsakes match this view
                  </p>
                  <p className="mt-1.5 font-lora text-sm italic text-[#7B6947]">
                    Try another search term or switch back to all letters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-4 rounded-full border border-[#C9A86A]/60 bg-[#F5E9D5] px-5 py-2 font-label text-xs font-bold text-[#3C3325] transition-colors hover:bg-[#FFF6D0]"
                  >
                    Show All Letters
                  </button>
                </div>
              )}

            {!lettersQuery.isLoading &&
              !lettersQuery.isError &&
              filteredLetters.length > 0 && (
                <motion.div
                  layout={!prefersReducedMotion}
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-x-7'
                      : 'grid grid-cols-1 gap-3.5 sm:gap-4'
                  }
                >
                  <AnimatePresence>
                    {filteredLetters.map((letter, index) => (
                      <MiniatureEnvelopeCard
                        key={letter.id}
                        letter={letter}
                        viewMode={viewMode}
                        index={index}
                        isOpening={openingLetterId === letter.id}
                        isDuplicating={duplicatingId === letter.id}
                        isMenuOpen={openMenuId === letter.id}
                        onToggleMenu={(id) =>
                          setOpenMenuId((prev) => (prev === id ? null : id))
                        }
                        onCloseMenu={() => setOpenMenuId(null)}
                        onOpenPreview={handleOpenPreview}
                        onEdit={handleEdit}
                        onDuplicate={handleDuplicate}
                        onOpenShare={handleOpenShare}
                        onRequestDelete={handleRequestDelete}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
          </div>
        </div>
      </motion.main>

      {/* Delete Confirmation Modal */}
      <DeleteLetterModal
        letter={deleteCandidate}
        isDeleting={deleteMutation.isPending}
        onCancel={() => {
          if (!deleteMutation.isPending) {
            setDeleteCandidate(null);
          }
        }}
        onConfirm={(id) => deleteMutation.mutate(id)}
      />

      {/* Interactive Physical Letter Preview Modal */}
      {previewLetter && (
        <EnvelopeModal
          isOpen={Boolean(previewLetter)}
          recipientName={previewLetter.recipientName || 'Friend'}
          letterTitle={previewLetter.title || 'Untitled Letter'}
          message={previewText}
          closingSignature={previewLetter.content.closingSignature || ''}
          templateId={previewLetter.templateType as TemplateId}
          envelopeConfig={previewLetter.envelopeConfig}
          environmentalEffect={
            (previewLetter.environmentalEffect ?? 'none') as EnvironmentalEffect
          }
          publishState={{
            isAuthenticated: true,
            isPublished: previewLetter.status === 'published',
            shareToken: previewLetter.shareToken ?? null,
            publishedAt: previewLetter.publishedAt ?? null,
            isBusy: publishMutation.isPending || unpublishMutation.isPending,
            errorMessage: shareError,
            onConfirmPublish: async () => {
              await publishMutation.mutateAsync(previewLetter);
            },
            onConfirmUnpublish: async () => {
              await unpublishMutation.mutateAsync(previewLetter);
            },
          }}
          onClose={() => {
            activePreviewIdRef.current = null;
            setPreviewLetter(null);
            setShareError(null);
          }}
        />
      )}

      {/* Share / QR / Publish / Unpublish Modal */}
      <ShareLetterModal
        letter={shareTarget}
        isBusy={publishMutation.isPending || unpublishMutation.isPending}
        errorMessage={shareError}
        onClose={() => {
          if (!publishMutation.isPending && !unpublishMutation.isPending) {
            setShareTarget(null);
            setShareError(null);
          }
        }}
        onPublish={async (target) => {
          await publishMutation.mutateAsync(target);
        }}
        onUnpublish={async (target) => {
          await unpublishMutation.mutateAsync(target);
        }}
      />
    </div>
  );
};

export default DashboardPage;
