import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../stores/editor';
import { useAuthStore } from '../../../stores/auth';
import { useUIStore } from '../../../stores/ui';
import BouquetStudioPage from '../pages/BouquetStudioPage';
import BouquetTemplateEditorPage from '../pages/BouquetTemplateEditorPage';
import { getBouquetTemplate } from '../data/templates/registry';
import {
  BOUQUET_DRAFT_STORAGE_KEY,
  MESSAGE_CHAR_LIMIT,
  useBouquetStore,
} from '../store/bouquetStore';

function renderStudio(initialEntry = '/bouquet/studio/forever-roses') {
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

describe('Bouquet Studio Phase 4 — personalisation and wrapping', () => {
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

  it('shows wrapping, ribbon, tag, and personalisation controls beside the bouquet preview', () => {
    renderStudio();

    expect(screen.getByRole('heading', { name: /Forever Roses/i })).toBeInTheDocument();
    expect(screen.getByTestId('template-bouquet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Wrap & Ribbon/i }));
    for (const wrappingId of getBouquetTemplate('forever-roses').allowedWrappingIds) {
      expect(screen.getByRole('radio', { name: new RegExp(wrappingId, 'i') })).toBeInTheDocument();
    }
    expect(screen.getByRole('radiogroup', { name: /Ribbon colour/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));
    expect(screen.getByLabelText(/Recipient name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Sender name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Personal message/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Antique Label/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add Heart/i })).not.toBeInTheDocument();
  });

  it('updates the live preview when wrapping, ribbon, tag, and gift details change', () => {
    renderStudio();

    fireEvent.click(screen.getByRole('button', { name: /Wrap & Ribbon/i }));
    const wrap = getBouquetTemplate('forever-roses').allowedWrappingIds[1];
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(wrap, 'i') }));
    expect(screen.getByTestId('template-bouquet')).toHaveAttribute('data-wrapping', wrap);

    fireEvent.click(screen.getByRole('radio', { name: /Ivory silk/i }));
    expect(screen.getByTestId('template-bouquet')).toHaveAttribute('data-ribbon', 'ivory-silk');
    expect(screen.getByTestId('template-ribbon-band')).toBeInTheDocument();
    expect(screen.getByTestId('template-bow')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));
    fireEvent.change(screen.getByLabelText(/Recipient name/i), { target: { value: 'Clara' } });
    fireEvent.change(screen.getByLabelText(/Sender name/i), { target: { value: 'Julian' } });
    fireEvent.change(screen.getByLabelText(/Personal message/i), { target: { value: 'Bloom for me.' } });
    fireEvent.click(screen.getByRole('radio', { name: /Midnight Scroll/i }));

    expect(screen.getByTestId('template-gift-tag')).toHaveTextContent('Clara');
    expect(screen.getByTestId('template-gift-tag')).toHaveTextContent('Julian');
    expect(useBouquetStore.getState().designs['forever-roses']?.tagStyle).toBe('midnight-scroll');
  });

  it('enforces the personal message character limit and shows a live counter', () => {
    renderStudio();
    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));

    const messageField = screen.getByLabelText(/Personal message/i);
    fireEvent.change(messageField, { target: { value: 'A'.repeat(MESSAGE_CHAR_LIMIT + 20) } });

    expect(useBouquetStore.getState().message).toHaveLength(MESSAGE_CHAR_LIMIT);
    expect(screen.getByText(new RegExp(`${MESSAGE_CHAR_LIMIT}\\s*/\\s*${MESSAGE_CHAR_LIMIT}`))).toBeInTheDocument();
  });

  it('lets the gift tag style change without adding free decorations', () => {
    renderStudio();
    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));
    fireEvent.click(screen.getByRole('radio', { name: /Botanical Card/i }));

    expect(useBouquetStore.getState().designs['forever-roses']?.tagStyle).toBe('botanical-card');
    expect(screen.queryByTestId('bouquet-decoration')).not.toBeInTheDocument();
  });

  it('keeps flower colour choices available after wrapping is added', () => {
    renderStudio();

    fireEvent.click(screen.getByRole('radio', { name: /White/i }));
    fireEvent.click(screen.getByRole('button', { name: /Wrap & Ribbon/i }));
    fireEvent.click(screen.getByRole('radio', { name: /ivory-parchment/i }));

    expect(useBouquetStore.getState().designs['forever-roses']?.flowerColor).toBe('white');
    expect(useBouquetStore.getState().designs['forever-roses']?.wrappingId).toBe('ivory-parchment');
  });

  it('restores wrapping and personalisation after refresh without writing letter storage', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();

    const first = renderStudio();
    fireEvent.click(screen.getByRole('button', { name: /Wrap & Ribbon/i }));
    fireEvent.click(screen.getByRole('radio', { name: /midnight-teal/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Words$/i }));
    fireEvent.change(screen.getByLabelText(/Recipient name/i), { target: { value: 'Clara' } });
    fireEvent.change(screen.getByLabelText(/Personal message/i), { target: { value: 'With love.' } });
    first.unmount();

    useBouquetStore.getState().resetDraft();
    renderStudio();

    expect(screen.getByTestId('template-bouquet')).toHaveAttribute('data-wrapping', 'midnight-teal');
    expect(screen.getByTestId('template-gift-tag')).toHaveTextContent('Clara');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('midnight-teal');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).not.toContain('Clara');
  });
});
