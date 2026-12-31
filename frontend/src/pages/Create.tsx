import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type {
  CloudLetter,
  FontFamilyToken,
  LetterElement,
  LetterElementStyle,
} from '@letters/shared';
import { ChevronLeft, ChevronRight, Eye, Palette, X } from 'lucide-react';
import ComposePanel, { type EditorDecorToggles } from '../components/editor/ComposePanel';
import ConfirmActionModal from '../components/editor/ConfirmActionModal';
import CreateGuestWarningModal from '../components/editor/CreateGuestWarningModal';
import DraftRecoveryBanner from '../components/editor/DraftRecoveryBanner';
import EnvelopeModal from '../components/editor/EnvelopeModal';
import LetterComposition from '../components/editor/LetterComposition';
import LetterPreviewDesk from '../components/editor/LetterPreviewDesk';
import NewLetterInaugurationOverlay from '../components/editor/NewLetterInaugurationOverlay';
import type { DecorativeElementAsset } from '../components/editor/elementsCatalog';
import {
  type StationeryPreset,
  toRomanNumeral,
} from '../components/editor/editorOptions';
import { renderFormattedLetterText } from '../components/editor/formatLetterText';
import { getLetterMessage } from '../components/editor/letterPagination';
import FallingParticles from '../components/FallingParticles';
import GoldenStardustCanvas from '../components/ui/GoldenStardustCanvas';
import { useCloudAutosave } from '../hooks/useCloudAutosave';
import { useViewport } from '../hooks/useMedia';
import { useEditorShortcuts } from '../hooks/useEditorShortcuts';
import { lettersApi } from '../lib/api';
import { useAuthStore } from '../stores/auth';
import { useUIStore } from '../stores/ui';
import {
  clearDraftFromStorage,
  hasMeaningfulDraftContent,
  INITIAL_TEMPLATES,
  isValidTemplateId,
  readStoredDraftMeta,
  useEditorStore,
} from '../stores/editor';

const EDITOR_PARTICLE_TYPES: ('maple' | 'blossom')[] = ['maple', 'blossom'];

const CreatePage = React.memo(() => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { width: viewportWidth } = useViewport();
  const isMobileWorkspace = viewportWidth < 768;

  const [mobileWorkspaceView, setMobileWorkspaceView] = React.useState<'design' | 'preview'>(
    'design'
  );
  const [isEnvelopeOpen, setIsEnvelopeOpen] = React.useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = React.useState(false);
  const [isFullscreenPreview, setIsFullscreenPreview] = React.useState(false);
  const [openEnvelopeWithPublish, setOpenEnvelopeWithPublish] = React.useState(false);
  const [publishError, setPublishError] = React.useState<string | null>(null);
  const [cloudNotice, setCloudNotice] = React.useState<string | null>(null);
  const [recoveryDismissed, setRecoveryDismissed] = React.useState(false);
  const [isResolvingAction, setIsResolvingAction] = React.useState(false);
  const [showGuestWarning, setShowGuestWarning] = React.useState(false);
  const [recentlyAddedAssetId, setRecentlyAddedAssetId] = React.useState<string | null>(null);
  const [isNewLetterConfirmOpen, setIsNewLetterConfirmOpen] = React.useState(false);
  const [isResettingLetter, setIsResettingLetter] = React.useState(false);
  const [newLetterError, setNewLetterError] = React.useState<string | null>(null);
  const [newLetterTabResetNonce, setNewLetterTabResetNonce] = React.useState(0);
  const [inaugurationKey, setInaugurationKey] = React.useState(0);
  const [isInauguratingNewLetter, setIsInauguratingNewLetter] = React.useState(false);
  const [decorToggles, setDecorToggles] = React.useState<EditorDecorToggles>({
    showStamp: true,
    showFloral: true,
    showTornCorner: true,
    showRibbon: true,
    showWaxNote: true,
  });

  const messageInputRef = React.useRef<HTMLTextAreaElement | null>(null);
  const hydratedRef = React.useRef(false);
  const loadedCloudIdRef = React.useRef<string | null>(null);
  const prevLocationKeyRef = React.useRef<string | null>(null);
  const internalUrlSyncLetterIdRef = React.useRef<string | null>(null);
  const handledIntentRef = React.useRef(false);
  const handledEntryWarningRef = React.useRef(false);

  const authStatus = useAuthStore((state) => state.status);
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen);
  const pendingIntent = useAuthStore((state) => state.pendingIntent);
  const consumePendingIntent = useAuthStore((state) => state.consumePendingIntent);
  const openAuthModal = useAuthStore((state) => state.openAuthModal);
  const createNavigationCount = useUIStore((state) => state.createNavigationCount);
  const lastNavCountRef = React.useRef(createNavigationCount);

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
  const cloudLetterId = useEditorStore((state) => state.cloudLetterId);
  const cloudSaveStatus = useEditorStore((state) => state.cloudSaveStatus);
  const conflictLetter = useEditorStore((state) => state.conflictLetter);
  const pastCount = useEditorStore((state) => state.past.length);
  const futureCount = useEditorStore((state) => state.future.length);

  const setTitle = useEditorStore((state) => state.setTitle);
  const setRecipientName = useEditorStore((state) => state.setRecipientName);
  const setClosingSignature = useEditorStore((state) => state.setClosingSignature);
  const setEnvelopeConfig = useEditorStore((state) => state.setEnvelopeConfig);
  const setEnvironmentalEffect = useEditorStore((state) => state.setEnvironmentalEffect);
  const switchTemplate = useEditorStore((state) => state.switchTemplate);
  const applyStationeryPreset = useEditorStore((state) => state.applyStationeryPreset);
  const resetDraft = useEditorStore((state) => state.resetDraft);
  const clearCloudBinding = useEditorStore((state) => state.clearCloudBinding);
  const addPage = useEditorStore((state) => state.addPage);
  const removePage = useEditorStore((state) => state.removePage);
  const setActivePage = useEditorStore((state) => state.setActivePage);
  const updateActivePageBackground = useEditorStore((state) => state.updateActivePageBackground);
  const updatePrimaryMessage = useEditorStore((state) => state.updatePrimaryMessage);
  const reflowPrimaryMessage = useEditorStore((state) => state.reflowPrimaryMessage);
  const updateElementStyle = useEditorStore((state) => state.updateElementStyle);
  const selectElement = useEditorStore((state) => state.selectElement);
  const addStickerElement = useEditorStore((state) => state.addStickerElement);
  const duplicateElement = useEditorStore((state) => state.duplicateElement);
  const updateStickerTransform = useEditorStore((state) => state.updateStickerTransform);
  const toggleLockElement = useEditorStore((state) => state.toggleLockElement);
  const toggleFlipElement = useEditorStore((state) => state.toggleFlipElement);
  const setElementLayerPosition = useEditorStore((state) => state.setElementLayerPosition);
  const resetElementPosition = useEditorStore((state) => state.resetElementPosition);
  const reorderStickerLayer = useEditorStore((state) => state.reorderStickerLayer);
  const removeElement = useEditorStore((state) => state.removeElement);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const saveDraftToStorage = useEditorStore((state) => state.saveDraftToStorage);
  const hydrateDraftFromStorage = useEditorStore((state) => state.hydrateDraftFromStorage);
  const hydrateFromCloudLetter = useEditorStore((state) => state.hydrateFromCloudLetter);
  const setCloudSyncMeta = useEditorStore((state) => state.setCloudSyncMeta);

  useEditorShortcuts();

  const {
    urlTemplateParam,
    urlLetterId,
    isNewDraftParam,
  } = React.useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      urlTemplateParam: params.get('template'),
      urlLetterId: params.get('letterId'),
      isNewDraftParam: params.get('new') === '1',
    };
  }, [location.search]);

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
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // Check existing cloud letters when authenticated without an active cloudLetterId
  const cloudLettersListQuery = useQuery({
    queryKey: ['letters'],
    queryFn: lettersApi.list,
    enabled: isAuthenticated && !urlLetterId && !cloudLetterId,
    refetchOnWindowFocus: false,
  });

  // Reopening the same /create?letterId=<id> while mounted refetches latest cloud state
  // unless active unsaved local edits exist or navigation was an internal URL sync.
  const refetchCloudLetter = cloudLetterQuery.refetch;
  React.useEffect(() => {
    if (!urlLetterId) {
      loadedCloudIdRef.current = null;
      prevLocationKeyRef.current = location.key;
      return;
    }

    if (prevLocationKeyRef.current === null) {
      prevLocationKeyRef.current = location.key;
      return;
    }

    if (prevLocationKeyRef.current === location.key) {
      return;
    }
    prevLocationKeyRef.current = location.key;

    if (internalUrlSyncLetterIdRef.current === urlLetterId) {
      internalUrlSyncLetterIdRef.current = null;
      return;
    }

    const currentState = useEditorStore.getState();
    const hasActiveUnsavedEdits =
      currentState.cloudLetterId === urlLetterId &&
      (currentState.cloudDirty || currentState.isDirty);

    if (hasActiveUnsavedEdits) {
      return;
    }

    loadedCloudIdRef.current = null;
    if (isAuthenticated) {
      void refetchCloudLetter();
    }
  }, [isAuthenticated, urlLetterId, location.key, refetchCloudLetter]);

  // Hydrate editor once per opened cloud letter ID; never overwrite active local/in-memory edits
  React.useEffect(() => {
    const fetched = cloudLetterQuery.data;
    if (!isAuthenticated || !urlLetterId || !fetched) return;
    if (fetched.id !== urlLetterId) return;
    if (cloudLetterQuery.isFetching) return;
    if (loadedCloudIdRef.current === fetched.id) return;

    const currentState = useEditorStore.getState();
    const hasUnsavedInMemoryEdits =
      currentState.cloudLetterId === fetched.id &&
      (currentState.cloudDirty ||
        currentState.isDirty ||
        (currentState.cloudVersion !== null && currentState.cloudVersion > fetched.version));

    if (hasUnsavedInMemoryEdits) {
      loadedCloudIdRef.current = fetched.id;
      return;
    }

    if (
      currentState.cloudLetterId === fetched.id &&
      currentState.cloudVersion === fetched.version &&
      currentState.cloudUpdatedAt === fetched.updatedAt
    ) {
      loadedCloudIdRef.current = fetched.id;
      return;
    }

    const stored = readStoredDraftMeta();
    const hasNewerLocalEditsForSameLetter =
      Boolean(stored) &&
      stored?.cloudLetterId === fetched.id &&
      Boolean(stored?.savedAt) &&
      Date.parse(stored!.savedAt!) > Date.parse(fetched.updatedAt) + 500 &&
      hasMeaningfulDraftContent(stored!.snapshot);

    loadedCloudIdRef.current = fetched.id;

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
    cloudLetterQuery.isFetching,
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
      internalUrlSyncLetterIdRef.current = created.id;
      loadedCloudIdRef.current = created.id;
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

  const primaryTextElement: LetterElement | undefined = pages[0]?.elements.find(
    (el) => el.type === 'text'
  );
  const activePageMessage =
    activePage?.elements.find((el) => el.type === 'text')?.content.text ?? '';
  const activeMessage = React.useMemo(() => getLetterMessage(pages), [pages]);
  const activeFontFamily =
    primaryTextElement?.styleConfig.fontFamily ?? activeTemplate.defaultFontFamily;
  const activeFontSize = primaryTextElement?.styleConfig.fontSize ?? 'md';
  const activeTextAlign = primaryTextElement?.styleConfig.textAlign ?? 'left';
  const activeItalic = primaryTextElement?.styleConfig.italic ?? activeTemplate.defaultItalic;
  const activeInkColor = primaryTextElement?.styleConfig.color ?? '#493126';

  const hasAnyMessage = activeMessage.trim().length > 0;

  const handleSaveDraft = React.useCallback(() => {
    saveDraftToStorage();
    if (isAuthenticated && !shouldShowRecoveryBanner) {
      void saveNow();
    }
  }, [saveDraftToStorage, isAuthenticated, shouldShowRecoveryBanner, saveNow]);

  const handleOpenEnvelope = React.useCallback(() => {
    saveDraftToStorage();
    setPublishError(null);
    setOpenEnvelopeWithPublish(false);
    setIsEnvelopeOpen(true);
  }, [saveDraftToStorage]);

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
      loadedCloudIdRef.current = res.letter.id;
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
      loadedCloudIdRef.current = res.letter.id;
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

  const handleCloudAction = React.useCallback(
    (action: 'cloud-save' | 'publish') => {
      saveDraftToStorage();
      if (authStatus !== 'authenticated') {
        handledEntryWarningRef.current = true;
        setShowGuestWarning(false);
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
    },
    [saveDraftToStorage, authStatus, openAuthModal, location.pathname, location.search, saveNow]
  );

  const handleCloudSaveClick = React.useCallback(
    () => handleCloudAction('cloud-save'),
    [handleCloudAction]
  );

  const handlePublishClick = React.useCallback(
    () => handleCloudAction('publish'),
    [handleCloudAction]
  );

  const handleRetryCloudSave = React.useCallback(() => {
    void retrySave();
  }, [retrySave]);

  const handleDecorToggleChange = React.useCallback(
    (patch: Partial<EditorDecorToggles>) => {
      setDecorToggles((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleWaxSealColorChange = React.useCallback(
    (waxSealColor: string) => {
      setEnvelopeConfig({ waxSealColor });
    },
    [setEnvelopeConfig]
  );

  const handleOpenFullPreview = React.useCallback(() => {
    setIsPreviewModalOpen(true);
  }, []);

  const handleToggleFullscreen = React.useCallback(() => {
    setIsFullscreenPreview((prev) => !prev);
  }, []);

  const handleFocusTitleInput = React.useCallback(() => {
    document.getElementById('input-title')?.focus();
  }, []);

  const handleFocusBodyInput = React.useCallback(() => {
    messageInputRef.current?.focus();
  }, []);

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
      loadedCloudIdRef.current = latest.id;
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

  const handleRequestNewLetter = React.useCallback(() => {
    if (isResettingLetter || isInauguratingNewLetter) return;
    setNewLetterError(null);
    setIsNewLetterConfirmOpen(true);
  }, [isResettingLetter, isInauguratingNewLetter]);

  const handleCancelNewLetter = React.useCallback(() => {
    if (isResettingLetter) return;
    setNewLetterError(null);
    setIsNewLetterConfirmOpen(false);
  }, [isResettingLetter]);

  const handleInaugurationComplete = React.useCallback(() => {
    setIsInauguratingNewLetter(false);
    setCloudNotice(
      isAuthenticated
        ? 'Started a fresh letter. Your previous letter remains saved in My Letters.'
        : 'Started a fresh blank letter.'
    );
    window.requestAnimationFrame(() => {
      messageInputRef.current?.focus({ preventScroll: true });
    });
  }, [isAuthenticated]);

  const handleConfirmNewLetter = async () => {
    if (isResettingLetter || isInauguratingNewLetter) return;
    setIsResettingLetter(true);
    setNewLetterError(null);

    try {
      const currentState = useEditorStore.getState();
      const shouldFlushCloud =
        isAuthenticated &&
        (Boolean(currentState.cloudLetterId && currentState.cloudDirty) ||
          (!currentState.cloudLetterId && hasMeaningfulDraftContent(currentState)));

      if (shouldFlushCloud) {
        const saved = await saveNow();
        const postSaveState = useEditorStore.getState();
        if (!saved || postSaveState.cloudSaveStatus === 'error' || postSaveState.cloudSaveStatus === 'conflict') {
          setNewLetterError(
            postSaveState.cloudSaveError ||
              'Unable to save your current letter before switching. Please retry saving first.'
          );
          return;
        }
      }

      if (isAuthenticated) {
        void queryClient.invalidateQueries({ queryKey: ['letters'] });
      }

      clearDraftFromStorage();
      clearCloudBinding();
      resetDraft('birthday');
      loadedCloudIdRef.current = null;
      internalUrlSyncLetterIdRef.current = null;
      hydratedRef.current = true;
      setRecoveryDismissed(true);
      setIsPreviewModalOpen(false);
      setIsFullscreenPreview(false);
      setIsEnvelopeOpen(false);
      setOpenEnvelopeWithPublish(false);
      setPublishError(null);
      setRecentlyAddedAssetId(null);
      setDecorToggles({
        showStamp: true,
        showFloral: true,
        showTornCorner: true,
        showRibbon: true,
        showWaxNote: true,
      });
      setNewLetterTabResetNonce((prev) => prev + 1);
      setIsNewLetterConfirmOpen(false);
      setCloudNotice(null);

      if (location.search) {
        navigate('/create', { replace: true });
      }

      setInaugurationKey((prev) => prev + 1);
      setIsInauguratingNewLetter(true);
    } finally {
      setIsResettingLetter(false);
    }
  };

  const handleFontChange = React.useCallback(
    (fontFamily: FontFamilyToken) => {
      if (!primaryTextElement) return;
      updateElementStyle(primaryTextElement.id, { fontFamily });
    },
    [primaryTextElement, updateElementStyle]
  );

  const handleFontSizeChange = React.useCallback(
    (fontSize: LetterElementStyle['fontSize']) => {
      if (!primaryTextElement) return;
      updateElementStyle(primaryTextElement.id, { fontSize });
    },
    [primaryTextElement, updateElementStyle]
  );

  const handleTextAlignChange = React.useCallback(
    (textAlign: LetterElementStyle['textAlign']) => {
      if (!primaryTextElement) return;
      updateElementStyle(primaryTextElement.id, { textAlign });
    },
    [primaryTextElement, updateElementStyle]
  );

  const handleToggleItalic = React.useCallback(() => {
    if (!primaryTextElement) return;
    updateElementStyle(primaryTextElement.id, { italic: !activeItalic });
  }, [primaryTextElement, activeItalic, updateElementStyle]);

  const handleInkChange = React.useCallback(
    (color: string) => {
      if (!primaryTextElement) return;
      updateElementStyle(primaryTextElement.id, { color });
    },
    [primaryTextElement, updateElementStyle]
  );

  const handleBotanicalTrimChange = React.useCallback(
    (botanicalTrim: boolean) => {
      updateActivePageBackground({ botanicalTrim });
    },
    [updateActivePageBackground]
  );

  // Show guest sign-in warning on EVERY unauthenticated entry or Create navigation click
  // (never suppressed via session/local storage; never triggers on regular rerenders)
  React.useEffect(() => {
    if (isAuthenticated) {
      handledEntryWarningRef.current = false;
      lastNavCountRef.current = createNavigationCount;
      setShowGuestWarning(false);
      return;
    }

    if (isAuthModalOpen) {
      setShowGuestWarning(false);
      lastNavCountRef.current = createNavigationCount;
      return;
    }

    if (authStatus !== 'unauthenticated' || urlLetterId) {
      return;
    }

    const navClickedAgain = createNavigationCount !== lastNavCountRef.current;
    if (navClickedAgain || (!handledEntryWarningRef.current && !isNewDraftParam)) {
      lastNavCountRef.current = createNavigationCount;
      handledEntryWarningRef.current = true;
      setShowGuestWarning(true);
    }
  }, [
    authStatus,
    isAuthenticated,
    urlLetterId,
    isNewDraftParam,
    isAuthModalOpen,
    createNavigationCount,
  ]);

  const handleWarningSignIn = React.useCallback(() => {
    saveDraftToStorage();
    handledEntryWarningRef.current = true;
    setShowGuestWarning(false);
    openAuthModal(
      'Use Google Sign-In to save drafts to the cloud, open your letter dashboard, and publish shareable letters.',
      {
        action: 'cloud-save',
        returnTo: `${location.pathname}${location.search}`,
      }
    );
  }, [saveDraftToStorage, openAuthModal, location.pathname, location.search]);

  const handleWarningContinueLocally = React.useCallback(() => {
    handledEntryWarningRef.current = true;
    setShowGuestWarning(false);
  }, []);

  const handleSelectStationery = React.useCallback(
    (preset: StationeryPreset) => {
      applyStationeryPreset(preset.templateId, preset.backgroundConfig);
    },
    [applyStationeryPreset]
  );

  const handleAddDecorativeElement = React.useCallback(
    (asset: DecorativeElementAsset) => {
      addStickerElement(asset);
      setRecentlyAddedAssetId(asset.id);
    },
    [addStickerElement]
  );

  const placedStickerCount = activePage.elements.filter((el) => el.type === 'sticker').length;

  const previewDateLabel = React.useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  return (
    <div className="desk-surface relative min-h-[calc(100vh-5.5rem)] overflow-x-hidden text-[#3E2A20] flex flex-col">
      <GoldenStardustCanvas tone="parchment" density="subtle" className="fixed inset-0 z-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      >
        <FallingParticles
          particleTypes={EDITOR_PARTICLE_TYPES}
          density={0.38}
          animationSpeed={0.8}
          includeSparkles
        />
      </div>

      {/* Outer Desk Corner Rose & Botanical Illustrations */}
      <svg
        viewBox="0 0 180 180"
        className="pointer-events-none fixed top-0 left-0 hidden xl:block w-36 h-36 opacity-85 z-[2]"
        fill="none"
        aria-hidden="true"
      >
        <path d="M10 150C26 96 58 46 130 14" stroke="#687650" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M40 94C68 84 96 64 114 44" stroke="#687650" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="52" cy="48" r="14" fill="#8C262E" fillOpacity="0.88" />
        <circle cx="52" cy="48" r="5" fill="#E8A2A8" />
        <circle cx="86" cy="28" r="9" fill="#A63B43" fillOpacity="0.82" />
        <circle cx="28" cy="86" r="10" fill="#B64B53" fillOpacity="0.78" />
        <ellipse cx="78" cy="58" rx="11" ry="4.5" transform="rotate(-24 78 58)" fill="#687650" fillOpacity="0.78" />
        <ellipse cx="36" cy="116" rx="11" ry="4.5" transform="rotate(42 36 116)" fill="#687650" fillOpacity="0.78" />
      </svg>
      <svg
        viewBox="0 0 180 180"
        className="pointer-events-none fixed top-0 right-0 hidden xl:block w-36 h-36 opacity-85 scale-x-[-1] z-[2]"
        fill="none"
        aria-hidden="true"
      >
        <path d="M10 150C26 96 58 46 130 14" stroke="#687650" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="48" cy="44" r="12" fill="#8C262E" fillOpacity="0.86" />
        <circle cx="48" cy="44" r="4.5" fill="#E8A2A8" />
        <circle cx="82" cy="24" r="8" fill="#A63B43" fillOpacity="0.8" />
        <ellipse cx="70" cy="56" rx="10" ry="4" transform="rotate(-20 70 56)" fill="#687650" fillOpacity="0.78" />
      </svg>

      <div className="relative z-10 flex flex-1 flex-col">
        {isAuthenticated && urlLetterId && cloudLetterQuery.isLoading && (
          <div className="max-w-[1380px] w-full mx-auto px-3 sm:px-4 lg:px-6 pt-2">
            <div
              role="status"
              className="px-4 py-2 rounded-xl bg-[#FFF6E6] border border-[#C5A16A]/65 text-sm font-label text-[#493126]"
            >
              Loading your saved keepsake from the cloud...
            </div>
          </div>
        )}

        {isAuthenticated && urlLetterId && cloudLetterQuery.isError && (
          <div className="max-w-[1380px] w-full mx-auto px-3 sm:px-4 lg:px-6 pt-2">
            <div
              role="alert"
              className="px-4 py-2 rounded-xl bg-[#FFD9E5]/60 border border-[#741B20]/45 text-sm font-label text-[#741B20] flex flex-wrap items-center justify-between gap-3"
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
          <div className="max-w-[1380px] w-full mx-auto px-3 sm:px-4 lg:px-6 pt-2">
            <div
              role="status"
              className="px-4 py-2 rounded-xl bg-sage border border-primary/30 text-sm font-label text-on-primary-container flex items-center justify-between gap-4"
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

        {!isFullscreenPreview && (
          <div className="sticky top-0 z-20 mx-auto w-full max-w-[1380px] bg-[#F7E8CF]/95 px-3 py-2 backdrop-blur-sm sm:px-4 md:hidden">
            <div
              role="group"
              aria-label="Letter workspace view"
              className="flex gap-1 rounded-xl border border-[#C9A86A]/65 bg-[#F2E2C7] p-1 shadow-[inset_0_1px_0_rgba(255,253,248,0.75)]"
            >
              <button
                type="button"
                aria-controls="letter-editor-controls"
                aria-pressed={mobileWorkspaceView === 'design'}
                onClick={() => setMobileWorkspaceView('design')}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 font-label text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24] ${
                  mobileWorkspaceView === 'design'
                    ? 'bg-[#7A1C24] text-[#FFF8EE]'
                    : 'text-[#493126] hover:bg-[#FFFDF8]/75'
                }`}
              >
                <Palette className="h-4 w-4" aria-hidden="true" />
                Design
              </button>
              <button
                type="button"
                aria-controls="letter-preview-workspace"
                aria-pressed={mobileWorkspaceView === 'preview'}
                onClick={() => setMobileWorkspaceView('preview')}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 font-label text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24] ${
                  mobileWorkspaceView === 'preview'
                    ? 'bg-[#7A1C24] text-[#FFF8EE]'
                    : 'text-[#493126] hover:bg-[#FFFDF8]/75'
                }`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Preview
              </button>
            </div>
          </div>
        )}

        {/* Main Editor Workspace */}
        <div className="flex-1 max-w-[1380px] w-full mx-auto px-3 sm:px-4 lg:px-6 pb-6 pt-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {!isFullscreenPreview && (
            <aside
              id="letter-editor-controls"
              className={`min-w-0 md:col-span-5 md:flex ${
                mobileWorkspaceView === 'design' ? 'flex' : 'hidden'
              }`}
            >
              <ComposePanel
                activePageIndex={activePageIndex}
                totalPages={pages.length}
                templateId={templateId}
                templateName={activeTemplate.name}
                recipientName={recipientName}
                title={title}
                activeMessage={activeMessage}
                closingSignature={closingSignature}
                isMobileDesignView={
                  isMobileWorkspace && mobileWorkspaceView === 'design'
                }
                activeFontFamily={activeFontFamily}
                activeFontSize={activeFontSize}
                activeTextAlign={activeTextAlign}
                activeItalic={activeItalic}
                activeInkColor={activeInkColor}
                activeBackground={activePage.backgroundConfig}
                waxSealColor={envelopeConfig.waxSealColor}
                environmentalEffect={environmentalEffect}
                decorToggles={decorToggles}
                canContinue={hasAnyMessage}
                placedStickerCount={placedStickerCount}
                recentlyAddedAssetId={recentlyAddedAssetId}
                messageInputRef={messageInputRef}
                onSelectStationery={handleSelectStationery}
                onAddDecorativeElement={handleAddDecorativeElement}
                onRecipientChange={setRecipientName}
                onTitleChange={setTitle}
                onMessageChange={updatePrimaryMessage}
                onClosingSignatureChange={setClosingSignature}
                onFontChange={handleFontChange}
                onFontSizeChange={handleFontSizeChange}
                onTextAlignChange={handleTextAlignChange}
                onToggleItalic={handleToggleItalic}
                onInkChange={handleInkChange}
                onBotanicalTrimChange={handleBotanicalTrimChange}
                onDecorToggleChange={handleDecorToggleChange}
                onWaxSealColorChange={handleWaxSealColorChange}
                onEffectChange={setEnvironmentalEffect}
                onContinueToEnvelope={handleOpenEnvelope}
                onPublishLetter={handlePublishClick}
                onNewLetter={handleRequestNewLetter}
                isNewLetterBusy={isResettingLetter || isInauguratingNewLetter}
                resetTabNonce={newLetterTabResetNonce}
              />
            </aside>
          )}

          <div
            id="letter-preview-workspace"
            aria-hidden={isMobileWorkspace && mobileWorkspaceView === 'design'}
            className={`min-w-0 ${
              isFullscreenPreview ? 'md:col-span-12' : 'md:col-span-7'
            } ${
              !isFullscreenPreview && mobileWorkspaceView === 'design'
                ? 'fixed left-[-10000px] top-0 invisible w-screen pointer-events-none md:visible md:static md:w-auto md:pointer-events-auto'
                : 'block'
            } md:block ${
              !isFullscreenPreview ? 'md:sticky md:top-4 md:self-start' : ''
            }`}
          >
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
              isAuthenticated={isAuthenticated}
              isDirty={isDirty}
              cloudSaveStatus={cloudSaveStatus}
              canUndo={pastCount > 0}
              canRedo={futureCount > 0}
              canContinueEnvelope={hasAnyMessage}
              isFullscreenPreview={isFullscreenPreview}
              selectedElementId={selectedElementId}
              messageInputRef={messageInputRef}
              onUndo={undo}
              onRedo={redo}
              onFontSizeChange={handleFontSizeChange}
              onToggleItalic={handleToggleItalic}
              onTextAlignChange={handleTextAlignChange}
              onMessageChange={updatePrimaryMessage}
              onReflowMessage={reflowPrimaryMessage}
              onSelectPage={setActivePage}
              onAddPage={addPage}
              onRemovePage={removePage}
              onSelectElement={selectElement}
              onCommitStickerTransform={updateStickerTransform}
              onDuplicateElement={duplicateElement}
              onDeleteElement={removeElement}
              onToggleLockElement={toggleLockElement}
              onFlipElement={toggleFlipElement}
              onSetLayerPosition={setElementLayerPosition}
              onResetElementPosition={resetElementPosition}
              onReorderLayer={reorderStickerLayer}
              onSaveDraft={handleSaveDraft}
              onSaveToCloud={handleCloudSaveClick}
              onRetryCloudSave={handleRetryCloudSave}
              onContinueToEnvelope={handleOpenEnvelope}
              onOpenFullPreview={handleOpenFullPreview}
              onToggleFullscreen={handleToggleFullscreen}
              onFocusTitleInput={handleFocusTitleInput}
              onFocusBodyInput={handleFocusBodyInput}
            />
          </div>
        </div>
      </div>

      {/* Distraction-Free Letter Preview Modal */}
      {isPreviewModalOpen && (
        <div
          id="letter-full-preview-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Keepsake letter sheet preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1812]/55 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsPreviewModalOpen(false);
            }
          }}
        >
          <div className="relative w-full max-w-[700px] my-auto flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-xl border border-[#C9A86A]/75 bg-[#FCF4E6] px-4 py-2.5 shadow-lg">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activePageIndex === 0}
                  onClick={() => activePageIndex > 0 && setActivePage(pages[activePageIndex - 1].id)}
                  aria-label="Preview previous page"
                  className="btn-vintage-icon h-8 w-8 rounded-lg"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="font-label text-xs font-bold text-[#3E2A20]">
                  Preview · Sheet {toRomanNumeral(activePageIndex + 1)} of {pages.length}
                </span>
                <button
                  type="button"
                  disabled={activePageIndex >= pages.length - 1}
                  onClick={() =>
                    activePageIndex < pages.length - 1 &&
                    setActivePage(pages[activePageIndex + 1].id)
                  }
                  aria-label="Preview next page"
                  className="btn-vintage-icon h-8 w-8 rounded-lg"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                {hasAnyMessage && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPreviewModalOpen(false);
                      handleOpenEnvelope();
                    }}
                    className="btn-vintage-primary px-3.5 py-1.5 text-[13px]"
                  >
                    Continue to Envelope
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close letter preview"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="btn-vintage-icon h-8 w-8 rounded-full"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <LetterComposition
              canvasId="letter-full-preview-sheet"
              page={activePage}
              pageIndex={activePageIndex}
              templateId={templateId}
              title={title}
              recipientName={recipientName}
              closingSignature={closingSignature}
              dateLabel={previewDateLabel}
              environmentalEffect={environmentalEffect}
              message={renderFormattedLetterText(activePageMessage)}
              messageStyle={{
                fontFamily: activeFontFamily,
                fontSize: activeFontSize,
                textAlign: activeTextAlign,
                italic: activeItalic,
                color: activeInkColor,
              }}
              showStamp={decorToggles.showStamp}
              showFloral={decorToggles.showFloral}
              showTornCorner={decorToggles.showTornCorner}
              showRibbon={decorToggles.showRibbon}
              showWaxNote={decorToggles.showWaxNote}
              readOnly
            />
          </div>
        </div>
      )}

      <CreateGuestWarningModal
        isOpen={showGuestWarning && !isAuthModalOpen}
        instantExit={isAuthModalOpen}
        onSignIn={handleWarningSignIn}
        onContinueLocally={handleWarningContinueLocally}
      />

      <NewLetterInaugurationOverlay
        isOpen={isInauguratingNewLetter}
        inaugurationKey={inaugurationKey}
        onComplete={handleInaugurationComplete}
      />

      <ConfirmActionModal
        id="modal-confirm-new-letter"
        isOpen={isNewLetterConfirmOpen}
        eyebrow="New Draft"
        title="Start a New Letter?"
        description="A fresh, blank letter will be started in the studio. Your current letter should be saved first—if you are signed in, LoveLet will save any pending changes automatically before starting fresh."
        confirmLabel="Start New Letter"
        cancelLabel="Cancel"
        confirmButtonId="btn-confirm-new-letter"
        cancelButtonId="btn-cancel-new-letter"
        isBusy={isResettingLetter}
        busyLabel="Saving & Starting New Letter..."
        errorMessage={newLetterError}
        onCancel={handleCancelNewLetter}
        onConfirm={() => void handleConfirmNewLetter()}
      />

      <EnvelopeModal
        isOpen={isEnvelopeOpen}
        recipientName={recipientName}
        letterTitle={title}
        message={activeMessage}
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
