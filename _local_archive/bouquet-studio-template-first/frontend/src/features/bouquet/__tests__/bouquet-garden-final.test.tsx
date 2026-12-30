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
import BouquetStudioPage from '../pages/BouquetStudioPage';
import { useBouquetStore } from '../store/bouquetStore';

function renderApp(initialEntry: string) {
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

describe('Bouquet Garden — final visual redesign', () => {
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

  it('uses a garden-only midnight navigation banner with Bouquet Studio active', () => {
    renderApp('/bouquet');

    const gardenHeader = screen.getByTestId('garden-header');
    expect(gardenHeader).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'LoveLet - Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bouquet Studio' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Gallery' })).toHaveAttribute('href', '/gallery');
  });

  it('keeps the global LoveLet header on gallery and studio pages', () => {
    const gallery = renderApp('/gallery');
    expect(screen.queryByTestId('garden-header')).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /LoveLet primary navigation/i })).toBeInTheDocument();
    gallery.unmount();

    renderApp('/bouquet/studio');
    expect(screen.queryByTestId('garden-header')).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /LoveLet primary navigation/i })).toBeInTheDocument();
  });

  it('keeps the cream studio CTA and secondary gallery link', () => {
    renderApp('/bouquet');

    const cta = screen.getByRole('link', { name: /Enter Bouquet Studio/i });
    expect(cta).toHaveAttribute('href', '/bouquet/studio');
    expect(cta.className).toMatch(/garden-cta/);
    expect(screen.getByRole('link', { name: /Back to Gallery/i })).toHaveAttribute('href', '/gallery');
    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
  });
});
