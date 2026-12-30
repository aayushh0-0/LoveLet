import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import GalleryPage from '../../../pages/Gallery';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetGardenPage from '../pages/BouquetGardenPage';
import BouquetRevealPage from '../pages/BouquetRevealPage';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import BouquetTemplateEditorPage from '../pages/BouquetTemplateEditorPage';
import { getBouquetTemplate } from '../data/templates/registry';
import { useBouquetStore } from '../store/bouquetStore';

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
            <Route path="bouquet/reveal" element={<BouquetRevealPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Bouquet Studio Phase 6 — polish and regression', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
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

  it('keeps gallery, garden, studio, and reveal routes available', () => {
    const gallery = renderBouquetApp('/gallery');
    expect(screen.getByRole('link', { name: /Create a Bouquet/i })).toHaveAttribute('href', '/bouquet');
    gallery.unmount();

    const garden = renderBouquetApp('/bouquet');
    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
    garden.unmount();

    const studio = renderBouquetApp('/bouquet/studio');
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Customise/i })).toHaveLength(5);
    studio.unmount();

    renderBouquetApp('/bouquet/reveal');
    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
  });

  it('keeps template blooms inside the shared bouquet viewBox', () => {
    renderBouquetApp('/bouquet/studio/spring-garden');

    const template = getBouquetTemplate('spring-garden');
    const blooms = screen.getAllByTestId('template-bloom');
    expect(blooms).toHaveLength(template.blooms.length);
    blooms.forEach((bloom) => {
      const x = Number(bloom.getAttribute('data-x'));
      const y = Number(bloom.getAttribute('data-y'));
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(400);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(560);
    });
  });

  it('keeps reveal actions available after finishing a bouquet', () => {
    useBouquetStore.getState().selectTemplate('sunshine');
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().saveDraftToStorage();

    renderBouquetApp('/bouquet/reveal');

    expect(screen.getByRole('link', { name: /Edit Bouquet/i })).toHaveAttribute('href', '/bouquet/studio/sunshine');
    expect(screen.getByRole('button', { name: /Replay Animation/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start a New Bouquet/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Gallery/i })).toHaveAttribute('href', '/gallery');
  });
});
