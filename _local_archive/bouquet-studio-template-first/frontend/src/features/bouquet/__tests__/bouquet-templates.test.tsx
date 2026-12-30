import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import GalleryPage from '../../../pages/Gallery';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../stores/editor';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import TemplateBouquet from '../components/template/TemplateBouquet';
import { BOUQUET_TEMPLATES, getBouquetTemplate } from '../data/templates/registry';
import { countGraphemes } from '../data/templates/textLimits';
import BouquetGardenPage from '../pages/BouquetGardenPage';
import BouquetLegacyPage from '../pages/BouquetLegacyPage';
import BouquetRevealPage from '../pages/BouquetRevealPage';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import BouquetTemplateEditorPage from '../pages/BouquetTemplateEditorPage';
import {
  BOUQUET_DRAFT_BACKUP_KEY,
  BOUQUET_DRAFT_STORAGE_KEY,
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
  useBouquetStore,
} from '../store/bouquetStore';

function renderBouquetApp(initialEntry = '/bouquet/studio') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="bouquet" element={<BouquetGardenPage />} />
            <Route path="bouquet/studio" element={<BouquetStudioPage />} />
            <Route path="bouquet/studio/:templateId" element={<BouquetTemplateEditorPage />} />
            <Route path="bouquet/legacy" element={<BouquetLegacyPage />} />
            <Route path="bouquet/reveal" element={<BouquetRevealPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

function persistLegacyHandmadeDraft() {
  window.localStorage.setItem(
    BOUQUET_DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      savedAt: '2026-01-01T00:00:00.000Z',
      snapshot: {
        recipientName: 'Clara',
        senderName: 'Julian',
        message: 'Bloom for me.',
        wrappingId: 'burgundy-elegance',
        ribbonStyleId: 'satin-bow',
        ribbonColor: '#741B20',
        ribbonFinish: 'satin',
        bowStyle: 'classic',
        ribbonWidth: 14,
        flowers: [
          {
            id: 'legacy-rose',
            type: 'rose',
            color: '#C4454A',
            x: 50,
            y: 48,
            scale: 1,
            rotation: 0,
            flipX: false,
            zIndex: 1,
          },
        ],
        decorations: [],
      },
    })
  );
}

describe('Bouquet Studio — template-first gifting', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
    useUIStore.getState().setReducedMotion(true);
    useAuthStore.setState({
      user: null,
      session: null,
      status: 'unauthenticated',
      error: null,
      isConfigured: false,
      isAuthModalOpen: false,
      authPromptReason: null,
      pendingIntent: null,
    });
  });

  afterEach(() => {
    cleanup();
    useUIStore.getState().setReducedMotion(false);
  });

  it('registers five templates with valid defaults and flower-type rules', () => {
    expect(BOUQUET_TEMPLATES).toHaveLength(5);
    expect(BOUQUET_TEMPLATES.map((template) => template.id)).toEqual([
      'sunshine',
      'forever-roses',
      'lavender-dream',
      'pure-bloom',
      'spring-garden',
    ]);

    for (const template of BOUQUET_TEMPLATES) {
      expect(template.allowedWrappingIds).toContain(template.defaults.wrappingId);
      expect(template.allowedRibbonIds).toContain(template.defaults.ribbonId);
      expect(template.allowedTagStyles).toContain(template.defaults.tagStyle);
      expect(template.allowedWrappingIds).toHaveLength(3);
      expect(template.allowedRibbonIds.length).toBeGreaterThanOrEqual(3);
      expect(template.allowedRibbonIds.length).toBeLessThanOrEqual(4);
      if (template.allowedFlowerColors.length > 0) {
        expect(template.allowedFlowerColors).toContain(template.defaults.flowerColor);
      }
    }

    const sunshine = getBouquetTemplate('sunshine');
    expect(sunshine.blooms.every((bloom) => bloom.kind === 'sunflower')).toBe(true);
    expect(sunshine.blooms.length).toBeGreaterThanOrEqual(5);
    expect(sunshine.blooms.length).toBeLessThanOrEqual(7);
    expect(sunshine.allowedFlowerColors).toHaveLength(0);

    const roses = getBouquetTemplate('forever-roses');
    expect(roses.blooms.every((bloom) => bloom.kind === 'rose')).toBe(true);
    expect(roses.blooms.length).toBeGreaterThanOrEqual(9);
    expect(roses.blooms.length).toBeLessThanOrEqual(12);
    expect(roses.defaults.flowerColor).toBe('red');
    expect(roses.allowedFlowerColors).toEqual(['pink', 'red', 'white', 'peach', 'lavender', 'burgundy']);

    const lavender = getBouquetTemplate('lavender-dream');
    expect(lavender.blooms.every((bloom) => bloom.kind === 'lavender')).toBe(true);
    expect(lavender.blooms.length).toBeGreaterThanOrEqual(8);
    expect(lavender.defaults.flowerColor).toBe('classic-lavender');

    const pure = getBouquetTemplate('pure-bloom');
    expect(
      pure.blooms.every((bloom) =>
        ['white-rose', 'ranunculus', 'lisianthus', 'babys-breath'].includes(bloom.kind)
      )
    ).toBe(true);
    expect(pure.defaults.flowerColor).toBe('ivory');
    expect(pure.defaults.ribbonId).toBe('antique-gold');

    const spring = getBouquetTemplate('spring-garden');
    expect(spring.allowedFlowerColors).toHaveLength(0);
    expect(spring.blooms.filter((bloom) => bloom.role === 'focal')).toHaveLength(3);
  });

  it('falls unknown template ids back to registry defaults', () => {
    expect(getBouquetTemplate('not-a-template').id).toBe(BOUQUET_TEMPLATES[0].id);
  });

  it('recolours every rose without changing bloom positions', () => {
    const template = getBouquetTemplate('forever-roses');
    const { rerender } = render(
      <TemplateBouquet
        templateId="forever-roses"
        flowerColor="red"
        wrappingId={template.defaults.wrappingId}
        ribbonId={template.defaults.ribbonId}
        tagStyle={template.defaults.tagStyle}
        recipientName=""
        senderName=""
        message=""
      />
    );

    const before = screen.getAllByTestId('template-bloom').map((node) => ({
      id: node.getAttribute('data-bloom-id'),
      x: node.getAttribute('data-x'),
      y: node.getAttribute('data-y'),
      color: node.getAttribute('data-flower-color'),
    }));
    expect(before.every((bloom) => bloom.color === 'red')).toBe(true);

    rerender(
      <TemplateBouquet
        templateId="forever-roses"
        flowerColor="lavender"
        wrappingId={template.defaults.wrappingId}
        ribbonId={template.defaults.ribbonId}
        tagStyle={template.defaults.tagStyle}
        recipientName=""
        senderName=""
        message=""
      />
    );

    const after = screen.getAllByTestId('template-bloom').map((node) => ({
      id: node.getAttribute('data-bloom-id'),
      x: node.getAttribute('data-x'),
      y: node.getAttribute('data-y'),
      color: node.getAttribute('data-flower-color'),
    }));
    expect(after.every((bloom) => bloom.color === 'lavender')).toBe(true);
    expect(after.map(({ id, x, y }) => ({ id, x, y }))).toEqual(before.map(({ id, x, y }) => ({ id, x, y })));
  });

  it('renders wrap and ribbon for every allowed combination without duplicate SVG ids', () => {
    const ids = new Set<string>();
    for (const template of BOUQUET_TEMPLATES) {
      for (const wrappingId of template.allowedWrappingIds) {
        for (const ribbonId of template.allowedRibbonIds) {
          const view = render(
            <TemplateBouquet
              templateId={template.id}
              flowerColor={template.defaults.flowerColor}
              wrappingId={wrappingId}
              ribbonId={ribbonId}
              tagStyle={template.defaults.tagStyle}
              recipientName="Clara"
              senderName="Julian"
              message="For you."
            />
          );
          expect(screen.getByTestId('template-bouquet')).toHaveAttribute('data-wrapping', wrappingId);
          expect(screen.getByTestId('template-bouquet')).toHaveAttribute('data-ribbon', ribbonId);
          expect(screen.getByTestId('template-ribbon-band')).toBeInTheDocument();
          expect(screen.getByTestId('template-bow')).toBeInTheDocument();
          view.container.querySelectorAll('[id]').forEach((node) => {
            const id = node.getAttribute('id');
            if (!id) return;
            expect(ids.has(id)).toBe(false);
            ids.add(id);
          });
          view.unmount();
        }
      }
    }
  });

  it('counts user-perceived characters and enforces limits on paste', () => {
    expect(countGraphemes('A👨‍👩‍👧')).toBe(2);
    expect(RECIPIENT_NAME_CHAR_LIMIT).toBe(30);
    expect(SENDER_NAME_CHAR_LIMIT).toBe(30);
    expect(MESSAGE_CHAR_LIMIT).toBe(240);

    useBouquetStore.getState().selectTemplate('forever-roses');
    renderBouquetApp('/bouquet/studio/forever-roses');

    const recipient = screen.getByLabelText(/Recipient name/i);
    fireEvent.paste(recipient, {
      clipboardData: { getData: () => '🌹'.repeat(40) },
    });
    fireEvent.change(recipient, { target: { value: '🌹'.repeat(40) } });
    expect(countGraphemes(useBouquetStore.getState().recipientName)).toBe(30);
    expect(screen.getByText(/30\s*\/\s*30/)).toBeInTheDocument();
  });

  it('persists template choices, restores them, and keeps text when switching templates', () => {
    useBouquetStore.getState().selectTemplate('forever-roses');
    useBouquetStore.getState().setFlowerColor('peach');
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().setSenderName('Julian');
    useBouquetStore.getState().setMessage('Always.');
    useBouquetStore.getState().selectTemplate('sunshine');
    useBouquetStore.getState().setWrappingId(getBouquetTemplate('sunshine').allowedWrappingIds[1]);

    expect(useBouquetStore.getState().recipientName).toBe('Clara');
    expect(useBouquetStore.getState().activeTemplateId).toBe('sunshine');

    useBouquetStore.getState().resetDraft();
    useBouquetStore.getState().hydrateDraftFromStorage();

    const restored = useBouquetStore.getState();
    expect(restored.activeTemplateId).toBe('sunshine');
    expect(restored.recipientName).toBe('Clara');
    expect(restored.message).toBe('Always.');
    expect(restored.designs['forever-roses']?.flowerColor).toBe('peach');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toBeNull();
  });

  it('migrates a handmade draft, backs it up, and keeps the earlier bouquet', () => {
    persistLegacyHandmadeDraft();
    useBouquetStore.getState().hydrateDraftFromStorage();

    expect(window.localStorage.getItem(BOUQUET_DRAFT_BACKUP_KEY)).toContain('legacy-rose');
    expect(useBouquetStore.getState().legacyDraft?.flowers[0]?.id).toBe('legacy-rose');
    expect(useBouquetStore.getState().recipientName).toBe('Clara');
    expect(useBouquetStore.getState().message).toBe('Bloom for me.');

    renderBouquetApp('/bouquet/studio');
    expect(screen.getByRole('link', { name: /View your earlier bouquet/i })).toBeInTheDocument();
  });

  it('survives corrupt storage without crashing and leaves letter storage untouched', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();
    window.localStorage.setItem(BOUQUET_DRAFT_STORAGE_KEY, '{not-json');

    expect(() => useBouquetStore.getState().hydrateDraftFromStorage()).not.toThrow();
    expect(useBouquetStore.getState().activeTemplateId).toBeNull();
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
  });

  it('shows the five template previews and a customise action in the studio gallery', () => {
    renderBouquetApp('/bouquet/studio');

    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Sunshine/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Forever Roses/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Lavender Dream/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Pure Bloom/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Spring Garden/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Customise/i })).toHaveLength(5);
    expect(screen.getAllByTestId('template-bouquet').length).toBeGreaterThanOrEqual(5);
  });

  it('moves radio selection with arrow keys', async () => {
    useBouquetStore.getState().selectTemplate('forever-roses');
    renderBouquetApp('/bouquet/studio/forever-roses');

    const red = await screen.findByRole('radio', { name: /^red$/i });
    red.focus();
    fireEvent.keyDown(screen.getByRole('radiogroup', { name: /Flower colour/i }), { key: 'ArrowRight' });
    expect(useBouquetStore.getState().designs['forever-roses']?.flowerColor).toBe('white');
  });

  it('lets the editor change wrap, ribbon, tag and words, then reset the design without clearing text', () => {
    renderBouquetApp('/bouquet/studio/forever-roses');

    fireEvent.change(screen.getByLabelText(/Recipient name/i), { target: { value: 'Clara' } });
    fireEvent.click(screen.getByRole('radio', { name: /Pink/i }));
    expect(useBouquetStore.getState().designs['forever-roses']?.flowerColor).toBe('pink');

    fireEvent.click(screen.getByRole('button', { name: /Wrap & Ribbon/i }));
    const wrap = getBouquetTemplate('forever-roses').allowedWrappingIds[1];
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(wrap, 'i') }));
    expect(useBouquetStore.getState().designs['forever-roses']?.wrappingId).toBe(wrap);

    fireEvent.click(screen.getByRole('button', { name: /Reset design/i }));
    expect(useBouquetStore.getState().designs['forever-roses']?.flowerColor).toBe('red');
    expect(useBouquetStore.getState().recipientName).toBe('Clara');
  });

  it('shows the recipient preview and continues to reveal', () => {
    renderBouquetApp('/bouquet/studio/lavender-dream');
    fireEvent.change(screen.getByLabelText(/Recipient name/i), { target: { value: 'Clara' } });
    fireEvent.change(screen.getByLabelText(/Personal message/i), { target: { value: 'For you, always.' } });
    fireEvent.click(screen.getByRole('button', { name: /^Preview$/i }));

    expect(screen.getByTestId('bouquet-final-preview')).toBeInTheDocument();
    expect(screen.getByText('Clara')).toBeInTheDocument();
    expect(screen.getByTestId('template-message-card')).toHaveTextContent('For you, always.');

    fireEvent.click(screen.getByRole('link', { name: /Continue to reveal/i }));
    expect(screen.getByRole('heading', { name: /Bouquet Reveal/i })).toBeInTheDocument();
    expect(screen.getByTestId('template-bouquet')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Clara');
  });

  it('reveals a legacy handmade bouquet and redirects when no draft exists', () => {
    persistLegacyHandmadeDraft();
    renderBouquetApp('/bouquet/reveal');
    expect(screen.getByTestId('bouquet-composition')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-flower')).toBeInTheDocument();

    cleanup();
    window.localStorage.clear();
    useBouquetStore.getState().resetDraft();
    renderBouquetApp('/bouquet/reveal');
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Bouquet Reveal/i })).not.toBeInTheDocument();
  });

  it('keeps bouquet SVG ids unique when several templates render together', () => {
    const view = render(
      <>
        {BOUQUET_TEMPLATES.map((template) => (
          <TemplateBouquet
            key={template.id}
            templateId={template.id}
            flowerColor={template.defaults.flowerColor}
            wrappingId={template.defaults.wrappingId}
            ribbonId={template.defaults.ribbonId}
            tagStyle={template.defaults.tagStyle}
            recipientName=""
            senderName=""
            message=""
            showTag={false}
          />
        ))}
      </>
    );

    const ids = [...view.container.querySelectorAll('[id]')].map((node) => node.getAttribute('id'));
    expect(ids.length).toBeGreaterThan(20);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('shows the finished bouquet immediately when reduced motion is preferred', () => {
    const template = getBouquetTemplate('sunshine');
    const { container } = render(
      <TemplateBouquet
        templateId="sunshine"
        flowerColor={template.defaults.flowerColor}
        wrappingId={template.defaults.wrappingId}
        ribbonId={template.defaults.ribbonId}
        tagStyle={template.defaults.tagStyle}
        recipientName=""
        senderName=""
        message=""
        showTag={false}
        motionLevel="full"
      />
    );

    expect(screen.getByTestId('template-bouquet').className).toMatch(/is-motion-off/);
    expect(container.querySelector('.is-idle')).toBeNull();
    expect(container.querySelector('.is-entering')).toBeNull();
    expect(screen.getByTestId('template-ribbon-band')).toBeInTheDocument();
    expect(screen.getByTestId('template-bow')).toBeInTheDocument();
  });

  it('does not remount bouquet blooms when the recipient name is typed', () => {
    useBouquetStore.getState().selectTemplate('forever-roses');
    renderBouquetApp('/bouquet/studio/forever-roses');

    const blooms = screen.getAllByTestId('template-bloom');
    const first = blooms[0];
    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));
    fireEvent.change(screen.getByLabelText(/Recipient name/i), { target: { value: 'Clara' } });

    expect(screen.getAllByTestId('template-bloom')[0]).toBe(first);
    expect(screen.getByTestId('template-bouquet')).toBeInTheDocument();
  });

  it('skips the reveal to the finished state and can replay it', () => {
    useUIStore.getState().setReducedMotion(false);
    useBouquetStore.getState().selectTemplate('lavender-dream');
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().setMessage('For you, always.');

    renderBouquetApp('/bouquet/reveal');

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'atmosphere');
    expect(screen.getByRole('button', { name: /^Skip$/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Skip$/i }));

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'invite');
    expect(screen.getByTestId('template-bouquet')).toBeInTheDocument();
    expect(screen.getByTestId('template-ribbon-band')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('reveal-open-card'));
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Clara');
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('For you, always.');

    fireEvent.click(screen.getByRole('button', { name: /Replay Animation/i }));
    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'atmosphere');
    expect(screen.getByRole('button', { name: /^Skip$/i })).toBeInTheDocument();
  });

  it('resets only the active template design and keeps shared words', () => {
    useBouquetStore.getState().selectTemplate('pure-bloom');
    useBouquetStore.getState().setFlowerColor('soft-cream');
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().resetDesign();

    expect(useBouquetStore.getState().designs['pure-bloom']?.flowerColor).toBe('ivory');
    expect(useBouquetStore.getState().recipientName).toBe('Clara');
  });
});
