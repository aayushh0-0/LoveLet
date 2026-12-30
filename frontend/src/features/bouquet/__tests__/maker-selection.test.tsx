import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import BouquetMakerPage from '../pages/BouquetMakerPage';
import { MAKER_DRAFT_STORAGE_KEY, useMakerStore } from '../store/makerStore';

function renderMaker() {
  return render(
    <MemoryRouter>
      <BouquetMakerPage />
    </MemoryRouter>
  );
}

describe('Pick Your Blooms selection', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useMakerStore.setState({ ...useMakerStore.getState(), hydrated: false });
    useMakerStore.getState().resetDraft();
    useMakerStore.getState().hydrate();
  });

  afterEach(() => {
    cleanup();
  });

  it('adds the same flower repeatedly and shows quantity', () => {
    renderMaker();
    const addRose = screen.getByRole('button', { name: 'Add Rose' });
    fireEvent.click(addRose);
    fireEvent.click(addRose);
    fireEvent.click(addRose);
    expect(screen.getByText('3 of 10 blooms selected')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('keeps Next disabled below 6 and enables it from 6 to 10', () => {
    renderMaker();
    const next = screen.getByRole('button', { name: 'Next' });
    expect(next).toBeDisabled();
    expect(screen.getByText('Pick at least 6 blooms to continue.')).toBeInTheDocument();

    for (let i = 0; i < 6; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Add Daisy' }));
    }
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('disables further adds at 10 and explains why', () => {
    renderMaker();
    for (let i = 0; i < 10; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Add Tulip' }));
    }
    expect(screen.getByRole('button', { name: 'Add Tulip' })).toBeDisabled();
    expect(screen.getByText('You have picked 10 blooms. Remove one to add another.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Add Rose' }));
    expect(useMakerStore.getState().flowers).toHaveLength(10);
  });

  it('removes one bloom and can clear all', () => {
    renderMaker();
    fireEvent.click(screen.getByRole('button', { name: 'Add Lily' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add Lily' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove one Lily' }));
    expect(useMakerStore.getState().flowers).toEqual(['lily']);
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(useMakerStore.getState().flowers).toEqual([]);
  });

  it('shows birth month only when the catalogue provides one', () => {
    renderMaker();
    fireEvent.click(screen.getByRole('button', { name: 'Rose details' }));
    expect(screen.getByText('Birth month: June')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tulip details' }));
    expect(screen.queryByText(/Birth month:/)).not.toBeInTheDocument();
    expect(screen.getByText('perfect love')).toBeInTheDocument();
  });

  it('does not write the archived draft key', () => {
    window.localStorage.setItem('lovelet-bouquet-draft-v1', '{"legacy":true}');
    renderMaker();
    fireEvent.click(screen.getByRole('button', { name: 'Add Orchid' }));
    expect(window.localStorage.getItem('lovelet-bouquet-draft-v1')).toBe('{"legacy":true}');
    expect(window.localStorage.getItem(MAKER_DRAFT_STORAGE_KEY)).toContain('orchid');
  });
});
