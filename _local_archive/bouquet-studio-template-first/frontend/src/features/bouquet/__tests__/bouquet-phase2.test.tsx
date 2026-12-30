import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import GalleryPage from '../../../pages/Gallery';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetGardenPage from '../pages/BouquetGardenPage';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import { useBouquetStore } from '../store/bouquetStore';

function renderGardenApp(initialEntry = '/bouquet') {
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
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Bouquet Studio Phase 2 — magical flower garden', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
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

  it('loads the magical garden on /bouquet with flowers and introductory copy', () => {
    renderGardenApp('/bouquet');

    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
    expect(screen.getByText(/Some feelings deserve more than words/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Grow something beautiful for someone special/i)
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('garden-flower').length).toBeGreaterThanOrEqual(5);
    expect(screen.getByTestId('garden-atmosphere')).toBeInTheDocument();
  });

  it('navigates from Enter Bouquet Studio to the existing studio route', () => {
    renderGardenApp('/bouquet');

    const cta = screen.getByRole('link', { name: /Enter Bouquet Studio/i });
    expect(cta).toHaveAttribute('href', '/bouquet/studio');
    fireEvent.click(cta);

    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
  });

  it('keeps Back to Gallery navigation from the garden', () => {
    renderGardenApp('/bouquet');

    const backLink = screen.getByRole('link', { name: /Back to Gallery/i });
    expect(backLink).toHaveAttribute('href', '/gallery');
    fireEvent.click(backLink);

    expect(screen.getByRole('heading', { name: /Template Gallery/i })).toBeInTheDocument();
  });

  it('shows fully bloomed flowers and hides particles when reduced motion is enabled', () => {
    useUIStore.getState().setReducedMotion(true);
    renderGardenApp('/bouquet');

    const garden = screen.getByTestId('magical-garden');
    expect(garden).toHaveAttribute('data-reduced-motion', 'true');
    expect(screen.getAllByTestId('garden-flower').length).toBeGreaterThanOrEqual(5);
    expect(screen.queryByTestId('garden-particle')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Enter Bouquet Studio/i })).toBeInTheDocument();
  });
});
