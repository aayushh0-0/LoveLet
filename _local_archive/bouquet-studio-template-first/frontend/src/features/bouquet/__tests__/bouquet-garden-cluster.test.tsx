import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetGardenPage from '../pages/BouquetGardenPage';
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

describe('Bouquet Studio — garden cluster redesign', () => {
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

  it('renders one central garden cluster with flowers, foliage and grass', () => {
    renderGarden();

    expect(screen.getByTestId('garden-cluster')).toBeInTheDocument();
    expect(screen.getByTestId('garden-grass')).toBeInTheDocument();
    expect(screen.getByTestId('garden-foliage')).toBeInTheDocument();
    expect(screen.getAllByTestId('garden-flower').length).toBeGreaterThanOrEqual(7);
    expect(screen.getByRole('link', { name: /Enter Bouquet Studio/i })).toHaveAttribute(
      'href',
      '/bouquet/studio'
    );
  });

  it('keeps the cluster and navigation available when reduced motion is preferred', () => {
    useUIStore.getState().setReducedMotion(true);
    renderGarden();

    expect(screen.getByTestId('magical-garden')).toHaveAttribute('data-reduced-motion', 'true');
    expect(screen.getByTestId('garden-cluster')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Magical Flower Garden/i })).toBeInTheDocument();
  });
});
