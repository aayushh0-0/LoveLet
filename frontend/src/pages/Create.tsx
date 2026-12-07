import * as React from 'react';
import { useLocation } from 'react-router-dom';
import type {
  FontFamilyToken,
  LetterElement,
  LetterElementStyle,
  PageBackgroundConfig,
  TemplateId,
} from '@letters/shared';
import ComposePanel, { type EditorDecorToggles } from '../components/editor/ComposePanel';
import EnvelopeModal from '../components/editor/EnvelopeModal';
import EnvelopePreviewCard from '../components/editor/EnvelopePreviewCard';
import LetterPreviewDesk from '../components/editor/LetterPreviewDesk';
import StudioHeader from '../components/editor/StudioHeader';
import { useEditorShortcuts } from '../hooks/useEditorShortcuts';
import { useAuthStore } from '../stores/auth';
import { INITIAL_TEMPLATES, isValidTemplateId, useEditorStore } from '../stores/editor';

const CreatePage = React.memo(() => {
  const location = useLocation();
  const [isEnvelopeOpen, setIsEnvelopeOpen] = React.useState(false);
  const [cloudNotice, setCloudNotice] = React.useState<string | null>(null);
  const [decorToggles, setDecorToggles] = React.useState<EditorDecorToggles>({
    showStamp: true,
    showFloral: true,
    showTornCorner: true,
  });
  const hydratedRef = React.useRef(false);

  const authStatus = useAuthStore((state) => state.status);
  const authUser = useAuthStore((state) => state.user);
  const openAuthModal = useAuthStore((state) => state.openAuthModal);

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
  const pastCount = useEditorStore((state) => state.past.length);
  const futureCount = useEditorStore((state) => state.future.length);

  const setTitle = useEditorStore((state) => state.setTitle);
  const setRecipientName = useEditorStore((state) => state.setRecipientName);
  const setClosingSignature = useEditorStore((state) => state.setClosingSignature);
  const setEnvelopeConfig = useEditorStore((state) => state.setEnvelopeConfig);
  const setEnvironmentalEffect = useEditorStore((state) => state.setEnvironmentalEffect);
  const switchTemplate = useEditorStore((state) => state.switchTemplate);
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

  useEditorShortcuts();

  const urlParams = new URLSearchParams(location.search);
  const urlTemplateParam = urlParams.get('template');

  // Hydrate once on initial mount without clobbering saved template selection
  React.useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      hydrateDraftFromStorage(urlTemplateParam);
      return;
    }
    if (isValidTemplateId(urlTemplateParam)) {
      const currentTemplate = useEditorStore.getState().templateId;
      if (urlTemplateParam !== currentTemplate) {
        switchTemplate(urlTemplateParam);
      }
    }
  }, [urlTemplateParam, hydrateDraftFromStorage, switchTemplate]);

  // Debounced local draft autosave
  React.useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => {
      saveDraftToStorage();
    }, 800);
    return () => clearTimeout(timer);
  }, [isDirty, saveDraftToStorage]);

  // Flush unsaved draft before page unload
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
  };

  const handleOpenEnvelope = () => {
    saveDraftToStorage();
    setIsEnvelopeOpen(true);
  };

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

    setCloudNotice(
      action === 'publish'
        ? `Signed in as ${authUser?.email ?? 'your account'}. Publishing & shareable links will go live in Phase 3.`
        : `Signed in as ${authUser?.email ?? 'your account'}. Your draft is saved locally; cloud sync will go live in Phase 3.`
    );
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
    <div className="desk-surface min-h-[calc(100vh-7rem)] text-[#493126] flex flex-col">
      <StudioHeader
        isDirty={isDirty}
        formattedSavedTime={formattedSavedTime}
        canUndo={pastCount > 0}
        canRedo={futureCount > 0}
        canContinueEnvelope={hasAnyMessage}
        onUndo={undo}
        onRedo={redo}
        onSaveDraft={handleSaveDraft}
        onSaveToCloud={() => handleCloudAction('cloud-save')}
        onContinueToEnvelope={handleOpenEnvelope}
      />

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

      <div className="flex-1 max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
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
        onClose={() => setIsEnvelopeOpen(false)}
      />
    </div>
  );
});

CreatePage.displayName = 'CreatePage';
export default CreatePage;
