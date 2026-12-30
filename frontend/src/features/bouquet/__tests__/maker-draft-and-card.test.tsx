import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { countGraphemes } from '../data/textLimits';
import BouquetMakerPage from '../pages/BouquetMakerPage';
import {
  MAKER_DRAFT_STORAGE_KEY,
  createDefaultDraft,
  sanitizeDraft,
  useMakerStore,
} from '../store/makerStore';

function renderMaker() {
  return render(
    <MemoryRouter>
      <BouquetMakerPage />
    </MemoryRouter>
  );
}

describe('draft restore, corrupt storage, and card limits', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useMakerStore.getState().resetDraft();
  });

  afterEach(() => {
    cleanup();
  });

  it('restores a saved step and flowers after refresh', () => {
    const draft = {
      ...createDefaultDraft(),
      step: 'arrange' as const,
      flowers: ['rose', 'rose', 'lily', 'daisy', 'tulip', 'peony'],
      seed: 12,
    };
    window.localStorage.setItem(MAKER_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    useMakerStore.getState().hydrate();
    renderMaker();
    expect(screen.getByRole('heading', { name: 'Arrange your bouquet' })).toBeInTheDocument();
    expect(useMakerStore.getState().flowers).toHaveLength(6);
  });

  it('recovers from corrupt storage without crashing', () => {
    window.localStorage.setItem(MAKER_DRAFT_STORAGE_KEY, '{not-json');
    useMakerStore.getState().hydrate();
    renderMaker();
    expect(screen.getByRole('heading', { name: 'Pick 6 to 10 blooms' })).toBeInTheDocument();
    expect(screen.getByText(/could not be restored|could not be read/i)).toBeInTheDocument();
  });

  it('rejects an invalid stored draft shape', () => {
    expect(sanitizeDraft({ version: 1, flowers: ['not-a-flower'] })).toBeNull();
  });

  it('counts emoji and non-Latin text as visible characters and keeps line breaks', () => {
    expect(countGraphemes('👨‍👩‍👧‍👦')).toBe(1);
    expect(countGraphemes('नमस्ते')).toBeGreaterThan(0);
    window.localStorage.setItem(
      MAKER_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...createDefaultDraft(),
        flowers: ['rose', 'lily', 'daisy', 'tulip', 'peony', 'orchid'],
        step: 'card',
      })
    );
    useMakerStore.setState({ hydrated: false });
    renderMaker();
    const message = screen.getByLabelText(/Message/i);
    fireEvent.change(message, { target: { value: 'Hello\nBeloved 🌸' } });
    expect(useMakerStore.getState().message).toBe('Hello\nBeloved 🌸');
    fireEvent.change(message, { target: { value: 'a'.repeat(250) } });
    expect(countGraphemes(useMakerStore.getState().message)).toBe(240);
  });

  it('omits empty card fields on the preview card', () => {
    window.localStorage.setItem(
      MAKER_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...createDefaultDraft(),
        flowers: ['rose', 'lily', 'daisy', 'tulip', 'peony', 'orchid'],
        step: 'preview',
        recipient: '',
        message: 'Only this line',
        sender: '',
      })
    );
    useMakerStore.setState({ hydrated: false });
    renderMaker();
    expect(screen.getByText('Only this line')).toBeInTheDocument();
    expect(screen.queryByText('Dear')).not.toBeInTheDocument();
    expect(screen.queryByText('Sincerely,')).not.toBeInTheDocument();
  });
});
