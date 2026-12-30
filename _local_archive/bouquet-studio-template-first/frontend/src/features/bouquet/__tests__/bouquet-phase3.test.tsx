import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Layout from '../../../components/layout/Layout';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import BouquetTemplateEditorPage from '../pages/BouquetTemplateEditorPage';
import { getBouquetTemplate } from '../data/templates/registry';
import { useBouquetStore } from '../store/bouquetStore';

function renderStudio(initialEntry = '/bouquet/studio') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="bouquet/studio" element={<BouquetStudioPage />} />
            <Route path="bouquet/studio/:templateId" element={<BouquetTemplateEditorPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Bouquet Studio Phase 3 — template arrangements', () => {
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

  it('shows the five composed templates and Bouquet Studio heading', () => {
    renderStudio();

    expect(screen.getByRole('heading', { name: /Bouquet Studio/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Sunshine/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Forever Roses/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Lavender Dream/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Pure Bloom/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Spring Garden/i })).toBeInTheDocument();
    expect(screen.getAllByTestId('template-bouquet').length).toBeGreaterThanOrEqual(5);
    expect(screen.queryByRole('button', { name: /Add Rose/i })).not.toBeInTheDocument();
    expect(screen.queryByTestId('flower-inspector')).not.toBeInTheDocument();
  });

  it('opens a template and recolours every rose without offering resize, rotate, or delete', () => {
    renderStudio('/bouquet/studio/forever-roses');

    expect(screen.getByRole('heading', { name: /Forever Roses/i })).toBeInTheDocument();
    expect(screen.getByTestId('template-bouquet')).toBeInTheDocument();
    expect(screen.getAllByTestId('template-bloom')).toHaveLength(getBouquetTemplate('forever-roses').blooms.length);

    const before = screen.getAllByTestId('template-bloom').map((node) => ({
      id: node.getAttribute('data-bloom-id'),
      x: node.getAttribute('data-x'),
      y: node.getAttribute('data-y'),
    }));

    fireEvent.click(screen.getByRole('radio', { name: /Pink/i }));
    expect(useBouquetStore.getState().designs['forever-roses']?.flowerColor).toBe('pink');
    expect(screen.getAllByTestId('template-bloom').every((node) => node.getAttribute('data-flower-color') === 'pink')).toBe(
      true
    );
    expect(
      screen.getAllByTestId('template-bloom').map((node) => ({
        id: node.getAttribute('data-bloom-id'),
        x: node.getAttribute('data-x'),
        y: node.getAttribute('data-y'),
      }))
    ).toEqual(before);

    expect(screen.queryByLabelText(/Flower size/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Flower rotation/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Delete flower/i })).not.toBeInTheDocument();
  });

  it('keeps template bloom positions fixed instead of offering canvas dragging', () => {
    renderStudio('/bouquet/studio/sunshine');

    const blooms = screen.getAllByTestId('template-bloom');
    expect(blooms.length).toBeGreaterThanOrEqual(5);
    expect(screen.queryByTestId('bouquet-canvas')).not.toBeInTheDocument();
    blooms.forEach((bloom) => {
      expect(bloom.getAttribute('data-x')).toBeTruthy();
      expect(bloom.getAttribute('data-y')).toBeTruthy();
    });
  });
});
