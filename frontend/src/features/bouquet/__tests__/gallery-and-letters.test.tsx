import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Layout from '../../../components/layout/Layout';
import GalleryPage from '../../../pages/Gallery';
import RecipientLetterPage from '../../../pages/RecipientLetter';

describe('gallery bouquet entry and letters remain available', () => {
  afterEach(() => {
    cleanup();
  });

  it('still shows the bouquet card on Gallery and keeps letter templates', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/gallery']}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route path="gallery" element={<GalleryPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(screen.getByRole('heading', { name: 'Birthday Surprise' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A Heartfelt Apology' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create a Bouquet/i })).toHaveAttribute('href', '/bouquet');
  });

  it('keeps the letter recipient route mountable', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/v/ValidRecipientToken_0123456789abcdefghijk']}>
          <Routes>
            <Route path="/v/:token" element={<RecipientLetterPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(document.body).toBeTruthy();
  });
});
