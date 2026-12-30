import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import { useUIStore } from '../../../stores/ui';
import BouquetRevealPage from '../pages/BouquetRevealPage';
import { MESSAGE_CHAR_LIMIT, useBouquetStore } from '../store/bouquetStore';

function renderReveal() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/bouquet/reveal']}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="bouquet/reveal" element={<BouquetRevealPage />} />
            <Route path="bouquet/studio" element={<div>Bouquet Studio</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Bouquet reveal gift sequence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useBouquetStore.getState().resetDraft();
    useUIStore.getState().setReducedMotion(false);
    useBouquetStore.getState().selectTemplate('forever-roses');
  });

  afterEach(() => {
    cleanup();
    useUIStore.getState().setReducedMotion(false);
  });

  it('skips the assembly and lets the receiver open the card', () => {
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().setMessage('For you, always.');
    renderReveal();

    fireEvent.click(screen.getByRole('button', { name: /^Skip$/i }));
    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'invite');
    expect(screen.getByTestId('reveal-open-card')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('reveal-open-card'));
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Clara');
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('For you, always.');
  });

  it('replays from the invitation without leaving a broken step', () => {
    useBouquetStore.getState().setRecipientName('Clara');
    renderReveal();
    fireEvent.click(screen.getByRole('button', { name: /^Skip$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Replay Animation/i }));

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'atmosphere');
    fireEvent.click(screen.getByRole('button', { name: /^Skip$/i }));
    const skipAgain = screen.queryByRole('button', { name: /^Skip$/i });
    if (skipAgain) fireEvent.click(skipAgain);
    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'invite');
  });

  it('opens and reopens the envelope card', () => {
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().setSenderName('Julian');
    useBouquetStore.getState().setMessage('Bloom for me.');
    renderReveal();
    fireEvent.click(screen.getByRole('button', { name: /^Skip$/i }));
    fireEvent.click(screen.getByTestId('reveal-open-card'));

    expect(screen.getByTestId('reveal-envelope')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('From Julian');

    fireEvent.click(screen.getByRole('button', { name: /Close card/i }));
    expect(screen.queryByTestId('bouquet-reveal-message')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reopen card/i }));
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Bloom for me.');
  });

  it('shows the finished bouquet and card immediately when reduced motion is preferred', () => {
    useUIStore.getState().setReducedMotion(true);
    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().setMessage('Stay.');
    renderReveal();

    expect(screen.getByTestId('bouquet-reveal-stage')).toHaveAttribute('data-reveal-step', 'complete');
    expect(screen.getByTestId('template-bouquet')).toBeInTheDocument();
    expect(screen.getByTestId('bouquet-reveal-message')).toHaveTextContent('Stay.');
    expect(screen.queryByRole('button', { name: /^Skip$/i })).not.toBeInTheDocument();
  });

  it('keeps a 240-character message readable and omits empty fields', () => {
    useUIStore.getState().setReducedMotion(true);
    const longMessage = `${'春の便り。'.repeat(20)} 💌\nWith love, always.`.slice(0, MESSAGE_CHAR_LIMIT);
    useBouquetStore.getState().setMessage(longMessage);
    renderReveal();

    const card = screen.getByTestId('bouquet-reveal-message');
    expect(card).toHaveTextContent('With love, always.');
    expect(card.querySelector('.reveal-card-to')).toBeNull();
    expect(card.querySelector('.reveal-card-from')).toBeNull();
    expect(card.querySelector('.reveal-card-body')?.textContent?.length).toBeGreaterThan(40);
  });

  it('omits every empty field when no words were written', () => {
    useUIStore.getState().setReducedMotion(true);
    renderReveal();

    const card = screen.getByTestId('bouquet-reveal-message');
    expect(card.querySelector('.reveal-card-to')).toBeNull();
    expect(card.querySelector('.reveal-card-from')).toBeNull();
    expect(card).toHaveTextContent('A bouquet, wrapped and ready to give.');
  });
});
