import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetGardenPage from '../pages/BouquetGardenPage';
import { GARDEN_FLOWERS } from '../data/gardenLayout';
import { useBouquetStore } from '../store/bouquetStore';

function renderGarden() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/bouquet']}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="bouquet" element={<BouquetGardenPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Bouquet Studio — magical garden visual upgrade', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useBouquetStore.getState().resetDraft();
    useUIStore.getState().setReducedMotion(false);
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

  it('uses the supplied moonlit garden image as the page background', () => {
    renderGarden();

    const background = screen.getByTestId('garden-background');
    expect(background).toBeInTheDocument();
    expect(background.getAttribute('data-src') ?? '').toMatch(/moonlit-firefly-garden/i);
  });

  it('makes the flower arrangement substantially larger than the previous cluster', () => {
    const tallest = Math.max(...GARDEN_FLOWERS.map((flower) => flower.stemHeight));
    const shortest = Math.min(...GARDEN_FLOWERS.map((flower) => flower.stemHeight));

    expect(tallest).toBeGreaterThanOrEqual(400);
    expect(shortest).toBeGreaterThanOrEqual(210);
    expect(GARDEN_FLOWERS.length).toBeGreaterThanOrEqual(9);
  });

  it('keeps the garden copy, cluster and studio navigation', () => {
    renderGarden();

    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
    expect(screen.getByText(/Some feelings deserve more than words/i)).toBeInTheDocument();
    expect(screen.getByTestId('garden-cluster')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Enter Bouquet Studio/i })).toHaveAttribute(
      'href',
      '/bouquet/studio'
    );
    expect(screen.getByRole('link', { name: /Back to Gallery/i })).toHaveAttribute('href', '/gallery');
  });
});
