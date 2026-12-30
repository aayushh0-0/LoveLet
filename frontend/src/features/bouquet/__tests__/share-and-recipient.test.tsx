import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BouquetMakerPage from '../pages/BouquetMakerPage';
import BouquetRecipientPage from '../pages/BouquetRecipientPage';
import { createDefaultDraft, MAKER_DRAFT_STORAGE_KEY, useMakerStore } from '../store/makerStore';

vi.mock('../api/bouquetApi', async () => {
  const actual = await vi.importActual<typeof import('../api/bouquetApi')>('../api/bouquetApi');
  return {
    ...actual,
    createSharedBouquet: vi.fn(),
    fetchSharedBouquet: vi.fn(),
  };
});

import { createSharedBouquet, fetchSharedBouquet, BouquetApiError } from '../api/bouquetApi';

const SHARED_ID = '123e4567-e89b-42d3-a456-426614174000';

describe('share flow and recipient page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useMakerStore.getState().resetDraft();
    window.localStorage.setItem(
      MAKER_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...createDefaultDraft(),
        flowers: ['rose', 'lily', 'daisy', 'tulip', 'peony', 'orchid'],
        step: 'preview',
        recipient: 'Ada',
        message: 'For you',
        sender: 'Lin',
      })
    );
    useMakerStore.setState({ hydrated: false });
    vi.mocked(createSharedBouquet).mockReset();
    vi.mocked(fetchSharedBouquet).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('creates a link and disables the button while saving', async () => {
    let resolveSave: (value: string) => void = () => {};
    vi.mocked(createSharedBouquet).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
        })
    );

    render(
      <MemoryRouter>
        <BouquetMakerPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Create link' }));
    expect(screen.getByRole('button', { name: 'Creating link…' })).toBeDisabled();
    resolveSave(SHARED_ID);
    await waitFor(() => {
      expect(screen.getByDisplayValue(`http://localhost:5173/bouquet/${SHARED_ID}`)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Make another' })).toBeInTheDocument();
  });

  it('keeps the draft and offers retry when saving fails', async () => {
    vi.mocked(createSharedBouquet).mockRejectedValue(new Error('The bouquet could not be saved. Please try again.'));
    render(
      <MemoryRouter>
        <BouquetMakerPage />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Create link' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    });
    expect(useMakerStore.getState().message).toBe('For you');
    expect(screen.getByText('The bouquet could not be saved. Please try again.')).toBeInTheDocument();
  });

  it('shows loading, then the recipient bouquet', async () => {
    vi.mocked(fetchSharedBouquet).mockResolvedValue({
      id: SHARED_ID,
      flowers: ['rose', 'lily', 'daisy', 'tulip', 'peony', 'orchid'],
      greenery: 'broad-leaves',
      seed: 3,
      layoutVersion: 1,
      recipient: 'Ada',
      message: 'For you',
      sender: 'Lin',
      createdAt: '2026-12-31T00:00:00Z',
    });

    render(
      <MemoryRouter initialEntries={[`/bouquet/${SHARED_ID}`]}>
        <Routes>
          <Route path="/bouquet/:id" element={<BouquetRecipientPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Opening this bouquet…')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'I made this bouquet for you' })).toBeInTheDocument();
    });
    expect(screen.getByText('Dear Ada,')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Create link' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Make your own' })).toHaveAttribute('href', '/bouquet');
  });

  it('handles not found, invalid id, and network error with retry', async () => {
    vi.mocked(fetchSharedBouquet).mockRejectedValue(new BouquetApiError('not-found', 'missing'));
    const notFound = render(
      <MemoryRouter initialEntries={[`/bouquet/${SHARED_ID}`]}>
        <Routes>
          <Route path="/bouquet/:id" element={<BouquetRecipientPage />} />
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'This bouquet could not be found' })).toBeInTheDocument();
    });
    notFound.unmount();

    const invalid = render(
      <MemoryRouter initialEntries={['/bouquet/not-a-uuid']}>
        <Routes>
          <Route path="/bouquet/:id" element={<BouquetRecipientPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'This bouquet link is not valid' })).toBeInTheDocument();
    invalid.unmount();

    vi.mocked(fetchSharedBouquet).mockRejectedValue(new BouquetApiError('network', 'The bouquet could not be loaded. Please try again.'));
    render(
      <MemoryRouter initialEntries={[`/bouquet/${SHARED_ID}`]}>
        <Routes>
          <Route path="/bouquet/:id" element={<BouquetRecipientPage />} />
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    });
  });
});
