import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type {
  CloudLetter,
  FontFamilyToken,
  LetterElement,
  LetterElementStyle,
  PageBackgroundConfig,
  TemplateId,
} from '@letters/shared';
import ComposePanel, { type EditorDecorToggles } from '../components/editor/ComposePanel';
import DraftRecoveryBanner from '../components/editor/DraftRecoveryBanner';
import EnvelopeModal from '../components/editor/EnvelopeModal';
import EnvelopePreviewCard from '../components/editor/EnvelopePreviewCard';
import LetterPreviewDesk from '../components/editor/LetterPreviewDesk';
import StudioHeader from '../components/editor/StudioHeader';
import { useCloudAutosave } from '../hooks/useCloudAutosave';
import { useEditorShortcuts } from '../hooks/useEditorShortcuts';
import { lettersApi } from '../lib/api';
import { useAuthStore } from '../stores/auth';
import {
  clearDraftFromStorage,
  hasMeaningfulDraftContent,
  INITIAL_TEMPLATES,
  isValidTemplateId,
  readStoredDraftMeta,
  useEditorStore,
} from '../stores/editor';

const CreatePage = React.memo(() => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isEnvelopeOpen, setIsEnvelopeOpen] = React.useState(false);
  const [openEnvelopeWithPublish, setOpenEnvelopeWithPublish] = React.useState(false);
  const [publishError, setPublishError] = React.useState<string | null>(null);
  const [cloudNotice, setCloudNotice] = React.useState<string | null>(null);
  const [recoveryDismissed, setRecoveryDismissed] = React.useState(false);
  const [isResolvingAction, setIsResolvingAction] = React.useState(false);
  const [decorToggles, setDecorToggles] = React.useState<EditorDecorToggles>({
    showStamp: true,
    showFloral: true,
    showTornCorner: true,
  });

  const hydratedRef = React.useRef(false);
  const loadedCloudIdRef = React.useRef<string | null>(null);
  const handledIntentRef = React.useRef(false);

  const authStatus = useAuthStore((state) => state.status);
  const pendingIntent = useAuthStore((state) => state.pendingIntent);
  const consumePendingIntent = useAuthStore((state) => state.consumePendingIntent);
  const openAuthModal = useAuthStore((state) => state.openAuthModal);

  const isAuthenticated = authStatus === 'authenticated';

  const title = useEditorStore((state) => state.title);
  const templateId = useEditorStore((state) => state.templateId);
  const recipientName = useEditorStore((state) => state.recipientName);
  const closingSignature = useEditorStore((state) => state.closingSignature);
  const envelopeConfig = useEditorStore((state) => state.envelopeConfig);
  const environmentalEffect = useEditorStore((state) => state.environmentalEffect);
  const pages = useEditorStore((state) => state.pages);
  const activePageId = useEditorStore((state) => state.activePageId);
  const selectedElementId = useEditorStore((state) => state.selectedElementId);
  const isDirty = useEditorStore((state) => state.isDirty);
  const lastSavedAt = useEditorStore((state) => state.lastSavedAt);
  const cloudLetterId = useEditorStore((state) => state.cloudLetterId);
  const cloudSaveStatus = useEditorStore((state) => state.cloudSaveStatus);
  const cloudSaveError = useEditorStore((state) => state.cloudSaveError);
  const conflictLetter = useEditorStore((state) => state.conflictLetter);
  const pastCount = useEditorStore((state) => state.past.length);
  const futureCount = useEditorStore((state) => state.future.length);

  const setTitle = useEditorStore((state) => state.setTitle);
  const setRecipientName = useEditorStore((state) => state.setRecipientName);
  const setClosingSignature = useEditorStore((state) => state.setClosingSignature);
  const setEnvelopeConfig = useEditorStore((state) => state.setEnvelopeConfig);
  const setEnvironmentalEffect = useEditorStore((state) => state.setEnvironmentalEffect);
  const switchTemplate = useEditorStore((state) => state.switchTemplate);
  const resetDraft = useEditorStore((state) => state.resetDraft);
  const addPage = useEditorStore((state) => state.addPage);
  const removePage = useEditorStore((state) => state.removePage);
  const setActivePage = useEditorStore((state) => state.setActivePage);
  const updateActivePageBackground = useEditorStore((state) => state.updateActivePageBackground);
  const updatePrimaryMessage = useEditorStore((state) => state.updatePrimaryMessage);
  const updateElementStyle = useEditorStore((state) => state.updateElementStyle);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const saveDraftToStorage = useEditorStore((state) => state.saveDraftToStorage);
  const hydrateDraftFromStorage = useEditorStore((state) => state.hydrateDraftFromStorage);
  const hydrateFromCloudLetter = useEditorStore((state) => state.hydrateFromCloudLetter);
  const setCloudSyncMeta = useEditorStore((state) => state.setCloudSyncMeta);

  useEditorShortcuts();

  const urlParams = new URLSearchParams(location.search);
  const urlTemplateParam = urlParams.get('template');
  const urlLetterId = urlParams.get('letterId');
  const isNewDraftParam = urlParams.get('new') === '1';

  // Initial local hydration or ?new=1 fresh reset
  React.useEffect(() => {
    if (isNewDraftParam) {
      hydratedRef.current = true;
      loadedCloudIdRef.current = null;
      setRecoveryDismissed(true);
      clearDraftFromStorage();
      resetDraft(isValidTemplateId(urlTemplateParam) ? urlTemplateParam : 'birthday');
      navigate('/create', { replace: true });
      return;
    }

    if (!hydratedRef.current) {
      hydratedRef.current = true;
      if (!urlLetterId) {
        hydrateDraftFromStorage(urlTemplateParam);
      }
      return;
    }

    if (!urlLetterId && isValidTemplateId(urlTemplateParam)) {
      const currentTemplate = useEditorStore.getState().templateId;
      if (urlTemplateParam !== currentTemplate) {
        switchTemplate(urlTemplateParam);
      }
    }
  }, [
    isNewDraftParam,
    urlLetterId,
    urlTemplateParam,
    hydrateDraftFromStorage,
    resetDraft,
    switchTemplate,
    navigate,
  ]);

  // If signed in without ?letterId but localStorage already binds to a cloudLetterId, sync URL cleanly
  React.useEffect(() => {
    if (!isAuthenticated || urlLetterId || isNewDraftParam) return;
    const storedMeta = readStoredDraftMeta();
    if (storedMeta?.cloudLetterId) {
      navigate(`/create?letterId=${encodeURIComponent(storedMeta.cloudLetterId)}`, {
        replace: true,
      });
    }
  }, [isAuthenticated, urlLetterId, isNewDraftParam, navigate]);

  // Load explicit cloud letter when ?letterId=<id> is present
  const cloudLetterQuery = useQuery({
    queryKey: ['letter', urlLetterId],
    queryFn: () => lettersApi.get(urlLetterId!),
    enabled: isAuthenticated && Boolean(urlLetterId),
    retry: 1,
  });

  // Check existing cloud letters when authenticated without an active cloudLetterId
  const cloudLettersListQuery = useQuery({
    queryKey: ['letters'],
    queryFn: lettersApi.list,
    enabled: isAuthenticated && !urlLetterId && !cloudLetterId,
  });

  // Hydrate editor when fetched cloud letter arrives
  React.useEffect(() => {
    const fetched = cloudLetterQuery.data;
    if (!isAuthenticated || !urlLetterId || !fetched) return;
    if (loadedCloudIdRef.current === `${fetched.id}:${fetched.version}`) return;

    const stored = readStoredDraftMeta();
    const hasNewerLocalEditsForSameLetter =
      Boolean(stored) &&
      stored?.cloudLetterId === fetched.id &&
      Boolean(stored?.savedAt) &&
      Date.parse(stored!.savedAt!) > Date.parse(fetched.updatedAt) + 500 &&
      hasMeaningfulDraftContent(stored!.snapshot);

    loadedCloudIdRef.current = `${fetched.id}:${fetched.version}`;

    if (hasNewerLocalEditsForSameLetter && stored) {
      hydrateDraftFromStorage(null);
      setCloudSyncMeta({
        cloudLetterId: fetched.id,
        cloudVersion: fetched.version,
        cloudUpdatedAt: fetched.updatedAt,
        cloudDirty: true,
        cloudSaveStatus: 'unsaved',
      });
      return;
    }

    hydrateFromCloudLetter(fetched);
  }, [
    isAuthenticated,
    urlLetterId,
    cloudLetterQuery.data,
    hydrateFromCloudLetter,
    hydrateDraftFromStorage,
    setCloudSyncMeta,
  ]);

  // Determine whether an unbound local draft needs user recovery decision
  const currentEditorHasContent = React.useMemo(
    () => hasMeaningfulDraftContent({ title, recipientName, pages }),
    [title, recipientName, pages]
  );

  const cloudDrafts = cloudLettersListQuery.data ?? [];
  const shouldShowRecoveryBanner =
    isAuthenticated &&
    !urlLetterId &&
    !cloudLetterId &&
    !recoveryDismissed &&
    currentEditorHasContent &&
    !cloudLettersListQuery.isLoading &&
    cloudDrafts.length > 0;

  const isAutosavePaused =
    Boolean(urlLetterId && cloudLetterQuery.isLoading) ||
    shouldShowRecoveryBanner ||
    cloudSaveStatus === 'conflict';

  const handleLetterCreated = React.useCallback(
    (created: CloudLetter) => {
      loadedCloudIdRef.current = `${created.id}:${created.version}`;
      navigate(`/create?letterId=${encodeURIComponent(created.id)}`, { replace: true });
    },
    [navigate]
  );

  const { saveNow, retrySave } = useCloudAutosave({
    enabled: isAuthenticated,
    paused: isAutosavePaused,
    debounceMs: 1400,
    onLetterCreated: handleLetterCreated,
  });

  // Auto-migrate unbound local draft on first login when returning from "cloud-save" intent and no cloud drafts exist
  React.useEffect(() => {
    if (!isAuthenticated || handledIntentRef.current) return;
    if (!pendingIntent) return;
    if (urlLetterId || cloudLetterId) {
      consumePendingIntent();
      handledIntentRef.current = true;
      return;
    }
    if (cloudLettersListQuery.isLoading) return;

    handledIntentRef.current = true;
    const intent = consumePendingIntent();
    if (!intent) return;

    if (intent.action === 'cloud-save' && cloudDrafts.length === 0 && currentEditorHasContent) {
      void saveNow().then((saved) => {
        if (saved) {
          setCloudNotice('Your local draft has been saved to your cloud keepsake box.');
        }
      });
    } else if (intent.action === 'publish') {
      void saveNow();
      setPublishError(null);
      setOpenEnvelopeWithPublish(true);
      setIsEnvelopeOpen(true);
    }
  }, [
    isAuthenticated,
    pendingIntent,
    consumePendingIntent,
    urlLetterId,
    cloudLetterId,
    cloudLettersListQuery.isLoading,
    cloudDrafts.length,
    currentEditorHasContent,
    saveNow,
  ]);

  // Debounced local draft autosave (preserves offline/guest resilience)
  React.useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => {
      saveDraftToStorage();
    }, 800);
    return () => clearTimeout(timer);
  }, [isDirty, saveDraftToStorage]);

  // Flush unsaved local draft before page unload
  React.useEffect(() => {
    const handleBeforeUnload = () => {
      if (useEditorStore.getState().isDirty) {
        useEditorStore.getState().saveDraftToStorage();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const activeTemplate = INITIAL_TEMPLATES[templateId] ?? INITIAL_TEMPLATES.birthday;
  const activePageIndex = Math.max(
    0,
    pages.findIndex((p) => p.id === activePageId)
  );
  const activePage = pages[activePageIndex] ?? pages[0];

  const primaryTextElement: LetterElement | undefined =
    activePage?.elements.find((el) => el.id === selectedElementId && el.type === 'text') ??
    activePage?.elements.find((el) => el.type === 'text');

  const activeMessage = primaryTextElement?.content.text ?? '';
  const activeFontFamily =
    primaryTextElement?.styleConfig.fontFamily ?? activeTemplate.defaultFontFamily;
  const activeFontSize = primaryTextElement?.styleConfig.fontSize ?? 'md';
  const activeTextAlign = primaryTextElement?.styleConfig.textAlign ?? 'left';
  const activeItalic = primaryTextElement?.styleConfig.italic ?? activeTemplate.defaultItalic;
  const activeInkColor = primaryTextElement?.styleConfig.color ?? '#493126';

  const combinedLetterMessage = pages
    .map((page) =>
      page.elements
        .filter((el) => el.type === 'text' && el.content.text?.trim())
        .map((el) => el.content.text!.trim())
        .join('\n\n')
    )
    .filter(Boolean)
    .join('\n\n---\n\n');

  const hasAnyMessage = combinedLetterMessage.length > 0;

  const handleSaveDraft = () => {
    saveDraftToStorage();
    if (isAuthenticated && !shouldShowRecoveryBanner) {
      void saveNow();
    }
  };

  const handleOpenEnvelope = () => {
    saveDraftToStorage();
    setPublishError(null);
    setOpenEnvelopeWithPublish(false);
    setIsEnvelopeOpen(true);
  };

  const publishMutation = useMutation({
    mutationFn: async () => {
      let targetId = cloudLetterId ?? urlLetterId;
      if (!targetId || useEditorStore.getState().cloudDirty) {
        const saved = await saveNow();
        if (saved) {
          targetId = saved.id;
        }
      }
      if (!targetId) {
        throw new Error('Unable to save your letter before publishing. Please try again.');
      }
      return lettersApi.publish(targetId);
    },
    onSuccess: (res) => {
      setPublishError(null);
      loadedCloudIdRef.current = `${res.letter.id}:${res.letter.version}`;
      setCloudSyncMeta({
        cloudLetterId: res.letter.id,
        cloudVersion: res.letter.version,
        cloudUpdatedAt: res.letter.updatedAt,
        cloudDirty: false,
        cloudSaveStatus: 'saved',
      });
      queryClient.setQueryData(['letter', res.letter.id], res.letter);
      queryClient.invalidateQueries({ queryKey: ['letters'] });
      setCloudNotice('Your letter is published and ready to share!');
    },
    onError: (err) => {
      setPublishError(
        err instanceof Error ? err.message : 'Unable to publish this keepsake right now.'
      );
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: async () => {
      const targetId = cloudLetterId ?? urlLetterId;
      if (!targetId) {
        throw new Error('No published cloud letter is currently loaded.');
      }
      return lettersApi.unpublish(targetId);
    },
    onSuccess: (res) => {
      setPublishError(null);
      loadedCloudIdRef.current = `${res.letter.id}:${res.letter.version}`;
      setCloudSyncMeta({
        cloudLetterId: res.letter.id,
        cloudVersion: res.letter.version,
        cloudUpdatedAt: res.letter.updatedAt,
        cloudDirty: false,
        cloudSaveStatus: 'saved',
      });
      queryClient.setQueryData(['letter', res.letter.id], res.letter);
      queryClient.invalidateQueries({ queryKey: ['letters'] });
      setCloudNotice('Link revoked. This letter is now unpublished and private.');
    },
    onError: (err) => {
      setPublishError(
        err instanceof Error ? err.message : 'Unable to unpublish this letter right now.'
      );
    },
  });

  const handleCloudAction = (action: 'cloud-save' | 'publish') => {
    saveDraftToStorage();
    if (authStatus !== 'authenticated') {
      const reason =
        action === 'publish'
          ? 'Sign in with Google to publish your letter and generate a shareable recipient link.'
          : 'Sign in with Google to save your draft to the cloud across devices.';
      openAuthModal(reason, {
        action,
        returnTo: `${location.pathname}${location.search}`,
      });
      return;
    }

    if (action === 'publish') {
      void saveNow();
      setPublishError(null);
      setOpenEnvelopeWithPublish(true);
      setIsEnvelopeOpen(true);
      return;
    }

    setRecoveryDismissed(true);
    void saveNow().then((saved) => {
      if (saved) {
        setCloudNotice('Saved to your cloud keepsake box.');
      }
    });
  };

  const handleSaveLocalAsNew = async () => {
    setIsResolvingAction(true);
    try {
      setRecoveryDismissed(true);
      const saved = await saveNow();
      if (saved) {
        setCloudNotice('Local draft saved as a new cloud keepsake.');
      }
    } finally {
      setIsResolvingAction(false);
    }
  };

  const handleOpenLatestCloud = () => {
    const latest = cloudDrafts[0];
    if (!latest) return;
    setRecoveryDismissed(true);
    clearDraftFromStorage();
    loadedCloudIdRef.current = null;
    navigate(`/create?letterId=${encodeURIComponent(latest.id)}`, { replace: true });
  };

  const handleReloadCloudConflict = async () => {
    const targetId = conflictLetter?.id ?? urlLetterId ?? cloudLetterId;
    if (!targetId) return;
    setIsResolvingAction(true);
    try {
      const latest = await lettersApi.get(targetId);
      loadedCloudIdRef.current = `${latest.id}:${latest.version}`;
      hydrateFromCloudLetter(latest);
      queryClient.setQueryData(['letter', latest.id], latest);
      setCloudNotice('Loaded the latest saved cloud version.');
    } finally {
      setIsResolvingAction(false);
    }
  };

  const handleOverwriteConflict = async () => {
    if (!conflictLetter) return;
    setIsResolvingAction(true);
    try {
      const saved = await saveNow({ forceVersion: conflictLetter.version });
      if (saved) {
        setCloudNotice('Cloud letter updated with your edits.');
      }
    } finally {
      setIsResolvingAction(false);
    }
  };

  const handleFontChange = (fontFamily: FontFamilyToken) => {
    if (!primaryTextElement) return;
    updateElementStyle(primaryTextElement.id, { fontFamily });
  };

  const handleFontSizeChange = (fontSize: LetterElementStyle['fontSize']) => {
    if (!primaryTextElement) return;
    updateElementStyle(primaryTextElement.id, { fontSize });
  };

  const handleTextAlignChange = (textAlign: LetterElementStyle['textAlign']) => {
    if (!primaryTextElement) return;
    updateElementStyle(primaryTextElement.id, { textAlign });
  };

  const handleToggleItalic = () => {
    if (!primaryTextElement) return;
    updateElementStyle(primaryTextElement.id, { italic: !activeItalic });
  };

  const handleInkChange = (color: string) => {
    if (!primaryTextElement) return;
    updateElementStyle(primaryTextElement.id, { color });
  };

  const handlePaperChange = (config: PageBackgroundConfig) => {
    updateActivePageBackground(config);
  };

  const handleBotanicalTrimChange = (botanicalTrim: boolean) => {
    updateActivePageBackground({ botanicalTrim });
  };

  const formattedSavedTime = React.useMemo(() => {
    if (!lastSavedAt) return null;
    try {
      return new Date(lastSavedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  }, [lastSavedAt]);

  return (
    <div className="desk-surface min-h-[calc(100vh-7rem)] overflow-x-hidden text-[#493126] flex flex-col">
      <StudioHeader
        isDirty={isDirty}
        isAuthenticated={isAuthenticated}
        cloudSaveStatus={cloudSaveStatus}
        cloudSaveError={cloudSaveError}
        formattedSavedTime={formattedSavedTime}
        canUndo={pastCount > 0}
        canRedo={futureCount > 0}
        canContinueEnvelope={hasAnyMessage}
        onUndo={undo}
        onRedo={redo}
        onSaveDraft={handleSaveDraft}
        onSaveToCloud={() => handleCloudAction('cloud-save')}
        onRetryCloudSave={() => void retrySave()}
        onContinueToEnvelope={handleOpenEnvelope}
      />

      {isAuthenticated && urlLetterId && cloudLetterQuery.isLoading && (
        <div className="max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl pt-gutter-md">
          <div
            role="status"
            className="px-gutter-md py-gutter-sm rounded-md bg-[#FFF6E6] border border-[#C5A16A]/65 text-sm font-label text-[#493126]"
          >
            Loading your saved keepsake from the cloud...
          </div>
        </div>
      )}

      {isAuthenticated && urlLetterId && cloudLetterQuery.isError && (
        <div className="max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl pt-gutter-md">
          <div
            role="alert"
            className="px-gutter-md py-gutter-sm rounded-md bg-[#FFD9E5]/60 border border-[#741B20]/45 text-sm font-label text-[#741B20] flex flex-wrap items-center justify-between gap-3"
          >
            <span>
              {cloudLetterQuery.error instanceof Error
                ? cloudLetterQuery.error.message
                : 'Unable to load this cloud letter.'}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void cloudLetterQuery.refetch()}
                className="underline font-semibold"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="underline"
              >
                Back to My Letters
              </button>
            </div>
          </div>
        </div>
      )}

      {isAuthenticated && cloudSaveStatus === 'conflict' && (
        <DraftRecoveryBanner
          mode="conflict"
          conflictLetter={conflictLetter}
          isBusy={isResolvingAction}
          onReloadCloudConflict={() => void handleReloadCloudConflict()}
          onOverwriteConflict={() => void handleOverwriteConflict()}
        />
      )}

      {shouldShowRecoveryBanner && cloudSaveStatus !== 'conflict' && (
        <DraftRecoveryBanner
          mode="recovery"
          cloudDraftCount={cloudDrafts.length}
          isBusy={isResolvingAction}
          onSaveLocalAsNew={() => void handleSaveLocalAsNew()}
          onOpenLatestCloud={handleOpenLatestCloud}
          onDismissRecovery={() => setRecoveryDismissed(true)}
        />
      )}

      {cloudNotice && (
        <div className="max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl pt-gutter-md">
          <div
            role="status"
            className="px-gutter-md py-gutter-sm rounded-md bg-sage border border-primary/30 text-sm font-label text-on-primary-container flex items-center justify-between gap-4"
          >
            <span>{cloudNotice}</span>
            <button
              type="button"
              onClick={() => setCloudNotice(null)}
              className="text-label-sm underline hover:text-on-surface"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 max-w-[1360px] w-full mx-auto px-3 sm:px-gutter-xl py-4 sm:py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-gutter-xl items-start">
        {/* Left Column: Clean Editing Panel + Wax-Sealed Envelope Preview */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <ComposePanel
            activePageIndex={activePageIndex}
            totalPages={pages.length}
            templateId={templateId}
            recipientName={recipientName}
            title={title}
            activeMessage={activeMessage}
            closingSignature={closingSignature}
            activeFontFamily={activeFontFamily}
            activeFontSize={activeFontSize}
            activeTextAlign={activeTextAlign}
            activeItalic={activeItalic}
            activeInkColor={activeInkColor}
            activeBackground={activePage.backgroundConfig}
            waxSealColor={envelopeConfig.waxSealColor}
            environmentalEffect={environmentalEffect}
            decorToggles={decorToggles}
            onTemplateChange={(nextTemplateId: TemplateId) => switchTemplate(nextTemplateId)}
            onRecipientChange={setRecipientName}
            onTitleChange={setTitle}
            onMessageChange={updatePrimaryMessage}
            onClosingSignatureChange={setClosingSignature}
            onFontChange={handleFontChange}
            onFontSizeChange={handleFontSizeChange}
            onTextAlignChange={handleTextAlignChange}
            onToggleItalic={handleToggleItalic}
            onInkChange={handleInkChange}
            onPaperChange={handlePaperChange}
            onBotanicalTrimChange={handleBotanicalTrimChange}
            onDecorToggleChange={(patch) => setDecorToggles((prev) => ({ ...prev, ...patch }))}
            onWaxSealColorChange={(waxSealColor) => setEnvelopeConfig({ waxSealColor })}
            onEffectChange={setEnvironmentalEffect}
          />

          <EnvelopePreviewCard
            recipientName={recipientName}
            pageCount={pages.length}
            templateId={templateId}
            templateName={activeTemplate.name}
            waxSealColor={envelopeConfig.waxSealColor}
            envelopeColor={envelopeConfig.envelopeColor}
            canContinue={hasAnyMessage}
            onContinueToEnvelope={handleOpenEnvelope}
            onPublishLetter={() => handleCloudAction('publish')}
          />
        </aside>

        {/* Right Column: Large Live Letter Preview Desk */}
        <div className="lg:col-span-8">
          <LetterPreviewDesk
            pages={pages}
            activePage={activePage}
            activePageIndex={activePageIndex}
            templateId={templateId}
            title={title}
            recipientName={recipientName}
            activeMessage={activeMessage}
            closingSignature={closingSignature}
            activeFontFamily={activeFontFamily}
            activeFontSize={activeFontSize}
            activeTextAlign={activeTextAlign}
            activeItalic={activeItalic}
            activeInkColor={activeInkColor}
            environmentalEffect={environmentalEffect}
            decorToggles={decorToggles}
            onSelectPage={setActivePage}
            onAddPage={addPage}
            onRemovePage={removePage}
          />
        </div>
      </div>

      <EnvelopeModal
        isOpen={isEnvelopeOpen}
        recipientName={recipientName}
        letterTitle={title}
        message={combinedLetterMessage}
        closingSignature={closingSignature}
        templateId={templateId}
        envelopeConfig={envelopeConfig}
        environmentalEffect={environmentalEffect}
        publishState={{
          isAuthenticated,
          isPublished: cloudLetterQuery.data?.status === 'published',
          shareToken: cloudLetterQuery.data?.shareToken ?? null,
          publishedAt: cloudLetterQuery.data?.publishedAt ?? null,
          isBusy: publishMutation.isPending || unpublishMutation.isPending,
          errorMessage: publishError,
          openWithPublishStep: openEnvelopeWithPublish,
          onConfirmPublish: async () => {
            await publishMutation.mutateAsync();
          },
          onConfirmUnpublish: async () => {
            await unpublishMutation.mutateAsync();
          },
          onRequireSignIn: () => {
            setIsEnvelopeOpen(false);
            openAuthModal(
              'Sign in with Google to publish your letter and generate a shareable recipient link.',
              {
                action: 'publish',
                returnTo: `${location.pathname}${location.search}`,
              }
            );
          },
        }}
        onClose={() => {
          setIsEnvelopeOpen(false);
          setOpenEnvelopeWithPublish(false);
        }}
      />
    </div>
  );
});

CreatePage.displayName = 'CreatePage';
export default CreatePage;
