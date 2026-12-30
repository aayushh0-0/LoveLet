import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Layout from '../../../components/layout/Layout';
import GalleryPage from '../../../pages/Gallery';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../stores/editor';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetGardenPage from '../pages/BouquetGardenPage';
import BouquetLegacyPage from '../pages/BouquetLegacyPage';
import BouquetRevealPage from '../pages/BouquetRevealPage';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import BouquetTemplateEditorPage from '../pages/BouquetTemplateEditorPage';
import {
  BOUQUET_DRAFT_STORAGE_KEY,
  useBouquetStore,
} from '../store/bouquetStore';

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
        decorations: [
          {
            id: 'heart',
            type: 'heart',
            x: 62,
            y: 40,
            scale: 1,
            rotation: 0,
            zIndex: 30,
          },
        ],
      },
    })
  );
}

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

describe('Bouquet Studio Phase 5 — cinematic reveal', () => {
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
    vi.useRealTimers();
    useUIStore.getState().setReducedMotion(false);
  });

  it('keeps reveal from opening when there is no valid bouquet draft', () => {
    renderBouquetApp('/bouquet/reveal');

    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Bouquet Reveal/i })).not.toBeInTheDocument();
  });

  it('finishes a template bouquet and opens the reveal without clearing the draft', () => {
    renderBouquetApp('/bouquet/studio/forever-roses');

    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));
    fireEvent.change(screen.getByLabelText(/Recipient name/i), { target: { value: 'Clara' } });
    fireEvent.change(screen.getByLabelText(/Personal message/i), { target: { value: 'Bloom for me.' } });
    fireEvent.click(screen.getByRole('button', { name: /^Preview$/i }));
    fireEvent.click(screen.getByRole('link', { name: /Continue to reveal/i }));

    expect(screen.getByRole('heading', { name: /Bouquet Reveal/i })).toBeInTheDocument();
    expect(useBouquetStore.getState().activeTemplateId).toBe('forever-roses');
    expect(useBouquetStore.getState().recipientName).toBe('Clara');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('Clara');
  });

  it('renders the final composition with flowers, wrapping, ribbon, decorations, and the gift note', () => {
    persistLegacyHandmadeDraft();
    renderBouquetApp('/bouquet/reveal');

    expect(screen.getByRole('heading', { name: /Bouquet Reveal/i })).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-composition')).toHaveAttribute('data-wrapping', 'burgundy-elegance');
    expect(screen.getByTestId('bouquet-flower')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-ribbon')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-decoration')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Clara');
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Julian');
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Bloom for me.');
  });

  it('returns to the studio from Edit Bouquet without losing the draft', () => {
    persistLegacyHandmadeDraft();
    renderBouquetApp('/bouquet/reveal');
    fireEvent.click(screen.getByRole('link', { name: /Edit Bouquet/i }));

    expect(screen.getByRole('heading', { name: /Your earlier bouquet/i })).toBeInTheDocument();
    expect(useBouquetStore.getState().legacyDraft?.flowers[0]?.type).toBe('rose');
    expect(useBouquetStore.getState().recipientName).toBe('Clara');
    expect(screen.getByTestId('bouquet-flower')).toBeInTheDocument();
  });

  it('replays the reveal animation from the completed presentation', () => {
    persistLegacyHandmadeDraft();
    renderBouquetApp('/bouquet/reveal');

    const stage = screen.getByTestId('bouquet-reveal-stage');
    expect(stage).toHaveAttribute('data-reveal-step', 'complete');

    fireEvent.click(screen.getByRole('button', { name: /Replay Animation/i }));

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'complete');
    expect(screen.getByTestId('bouquet-composition')).toBeInTheDocument();
  });

  it('plays the cinematic sequence through to a completed presentation and can replay it', () => {
    vi.useFakeTimers();
    useUIStore.getState().setReducedMotion(false);
    persistLegacyHandmadeDraft();

    renderBouquetApp('/bouquet/reveal');

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'atmosphere');
    expect(screen.getByTestId('bouquet-composition')).toBeInTheDocument();
    expect(document.querySelector('.bouquet-wrapping')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Skip$/i }));

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'invite');
    expect(screen.getByTestId('bouquet-composition')).toBeInTheDocument();
    expect(document.querySelector('.bouquet-wrapping')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-ribbon')).toBeInTheDocument();
    expect(screen.queryByTestId('bouquet-reveal-particles')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Replay Animation/i }));

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'atmosphere');

    vi.useRealTimers();
  });

  it('asks for confirmation before starting a new bouquet and clears only the bouquet draft', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();
    persistLegacyHandmadeDraft();
    useBouquetStore.getState().hydrateDraftFromStorage();

    renderBouquetApp('/bouquet/reveal');
    fireEvent.click(screen.getByRole('button', { name: /Start a New Bouquet/i }));

    expect(screen.getByRole('dialog', { name: /Start a new bouquet/i })).toBeInTheDocument();
    expect(useBouquetStore.getState().legacyDraft?.flowers).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: /Keep this bouquet/i }));
    expect(screen.queryByRole('dialog', { name: /Start a new bouquet/i })).not.toBeInTheDocument();
    expect(useBouquetStore.getState().recipientName).toBe('Clara');

    fireEvent.click(screen.getByRole('button', { name: /Start a New Bouquet/i }));
    fireEvent.click(screen.getByRole('button', { name: /Clear bouquet and start again/i }));

    expect(useBouquetStore.getState().flowers).toHaveLength(0);
    expect(useBouquetStore.getState().recipientName).toBe('');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
  });

  it('shows the completed bouquet immediately when reduced motion is enabled', () => {
    persistLegacyHandmadeDraft();
    renderBouquetApp('/bouquet/reveal');

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'complete');
    expect(screen.getByTestId('bouquet-composition')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Clara');
    expect(screen.queryByTestId('bouquet-reveal-particles')).not.toBeInTheDocument();
  });
});
