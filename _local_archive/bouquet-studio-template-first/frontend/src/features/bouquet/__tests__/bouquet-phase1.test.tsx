import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import CreatePage from '../../../pages/Create';
import GalleryPage from '../../../pages/Gallery';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../stores/editor';
import { useAuthStore } from '../../../stores/auth';
import BouquetGardenPage from '../pages/BouquetGardenPage';
import BouquetRevealPage from '../pages/BouquetRevealPage';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import {
  BOUQUET_DRAFT_STORAGE_KEY,
  useBouquetStore,
} from '../store/bouquetStore';

function renderBouquetApp(initialEntry = '/gallery') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="create" element={<CreatePage />} />
            <Route path="bouquet" element={<BouquetGardenPage />} />
            <Route path="bouquet/studio" element={<BouquetStudioPage />} />
            <Route path="bouquet/reveal" element={<BouquetRevealPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Bouquet Studio Phase 1 — entry card and navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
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
  });

  it('shows the Bouquet card on Gallery beneath the existing letter templates', () => {
    renderBouquetApp('/gallery');

    expect(screen.getByRole('heading', { name: 'Birthday Surprise' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A Heartfelt Apology' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();

    const bouquetCard = screen.getByRole('link', { name: /Create a Bouquet/i });
    expect(bouquetCard).toHaveAttribute('href', '/bouquet');
    expect(screen.getByRole('link', { name: /Choose the Birthday Surprise template/i })).toHaveAttribute(
      'href',
      '/create?template=birthday'
    );
    expect(
      screen.getByRole('link', { name: /Choose the A Heartfelt Apology template/i })
    ).toHaveAttribute('href', '/create?template=apology');
  });

  it('navigates from the Bouquet card to the garden route', () => {
    renderBouquetApp('/gallery');

    fireEvent.click(screen.getByRole('link', { name: /Create a Bouquet/i }));

    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Gallery/i })).toHaveAttribute('href', '/gallery');
  });

  it('keeps Birthday and Apology cards working after the Bouquet card is added', () => {
    renderBouquetApp('/gallery');

    fireEvent.click(screen.getByRole('link', { name: /Choose the Birthday Surprise template/i }));

    expect(useEditorStore.getState().templateId).toBe('birthday');
    expect(screen.getByRole('heading', { name: /Compose Your Letter/i })).toBeInTheDocument();
  });

  it('loads the garden, studio, and reveal placeholder routes', () => {
    const { unmount } = renderBouquetApp('/bouquet');
    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
    unmount();

    const studio = renderBouquetApp('/bouquet/studio');
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    studio.unmount();

    renderBouquetApp('/bouquet/reveal');
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Bouquet Reveal/i })).not.toBeInTheDocument();
  });

  it('keeps bouquet drafts independent from letter drafts', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();

    useBouquetStore.getState().setRecipientName('Julian');
    useBouquetStore.getState().setMessage('For you, under the night garden.');
    useBouquetStore.getState().saveDraftToStorage();

    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('Julian');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).not.toContain('A letter for Maya');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).not.toContain('Julian');

    useBouquetStore.getState().resetDraft();
    expect(useBouquetStore.getState().recipientName).toBe('');
    expect(useEditorStore.getState().title).toBe('A letter for Maya');
  });

  it('leaves existing letter creation unaffected when visiting bouquet routes', () => {
    renderBouquetApp('/bouquet/studio');

    expect(screen.queryByRole('heading', { name: /Compose Your Letter/i })).not.toBeInTheDocument();
    expect(useEditorStore.getState().templateId).toBe('birthday');
    expect(screen.getByRole('link', { name: /^Create$/i })).toHaveAttribute('href', '/create');
  });
});
