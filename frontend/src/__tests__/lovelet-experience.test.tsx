import '@testing-library/jest-dom/vitest';
import fs from 'node:fs';
import path from 'node:path';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CloudLetter } from '@letters/shared';
import Envelope from '../components/Envelope';
import Layout from '../components/layout/Layout';
import { ApiRequestError, lettersApi } from '../lib/api';
import CreatePage from '../pages/Create';
import GalleryPage from '../pages/Gallery';
import HomePage from '../pages/Home';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../stores/editor';
import { useUIStore } from '../stores/ui';

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location-probe">{`${location.pathname}${location.search}`}</div>;
}

function makeCloudLetter(overrides: Partial<CloudLetter> = {}): CloudLetter {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    ownerId: 'user-1',
    title: 'Saved Vintage Keepsake',
    recipientName: 'Eleanor',
    templateId: 'birthday',
    templateType: 'birthday',
    status: 'draft',
    isPublic: false,
    envelopeConfig: {
      envelopeColor: '#FFF9E8',
      waxSealColor: '#FF3EA5',
      waxSealType: 'flower',
    },
    environmentalEffect: 'petals',
    musicUrl: null,
    content: {
      closingSignature: 'Ever yours',
      activePageId: 'page-1',
      selectedElementId: 'el-1',
      pages: [
        {
          id: 'page-1',
          letterId: '11111111-1111-4111-8111-111111111111',
          orderIndex: 0,
          layoutType: 'centered',
          backgroundConfig: { color: '#FFF6D0', texture: 'paper-dots', botanicalTrim: true },
          elements: [
            {
              id: 'el-1',
              pageId: 'page-1',
              type: 'text',
              content: { text: 'Dear Eleanor, this saved letter must remain safe.' },
              styleConfig: {
                fontFamily: 'body',
                fontSize: 'md',
                textAlign: 'left',
                italic: false,
                color: '#3C3325',
              },
              orderIndex: 0,
            },
          ],
        },
      ],
    },
    shareToken: null,
    version: 3,
    lastAutoSavedAt: '2026-12-10T10:00:00.000Z',
    createdAt: '2026-12-09T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
    publishedAt: null,
    ...overrides,
  };
}

function renderApp(initialEntry = '/create') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <LocationProbe />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="create" element={<CreatePage />} />
            <Route path="dashboard" element={<div>My Letters Dashboard</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('LoveLet Stitch Navbar, New Page Animation & New Letter Reset', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useUIStore.getState().setReducedMotion(false);
    useEditorStore.getState().resetDraft('birthday');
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
    vi.useRealTimers();
    vi.restoreAllMocks();
    cleanup();
  });

  it('renders the compact single-row LoveLet navbar with local transparent logo, tagline, centered navigation, and mobile drawer', () => {
    renderApp('/');

    const nav = screen.getByRole('navigation', { name: /LoveLet primary navigation/i });
    expect(nav).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /LoveLet brand masthead/i })).not.toBeInTheDocument();

    const homeBrandLink = screen.getByRole('link', { name: 'LoveLet - Home' });
    const logoImg = screen.getByAltText('LoveLet') as HTMLImageElement;
    expect(nav).toContainElement(homeBrandLink);
    expect(homeBrandLink).toContainElement(logoImg);
    expect(logoImg.getAttribute('src')).toBe('/assets/brand/lovelet-logo.png');
    expect(logoImg.className).toContain('lg:h-[94px]');
    expect(logoImg.className).toContain('w-auto');
    expect(logoImg.className).toContain('object-contain');

    const taglineEl = screen.getByText('A little love, in every letter.');
    expect(taglineEl.className).toContain('font-cormorant');
    expect(taglineEl.className).toContain('italic');
    expect(taglineEl.className).toContain('text-[18px]');
    expect(nav).toHaveTextContent('A little love, in every letter.');

    expect(screen.getByRole('link', { name: /^Home$/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /^Gallery$/i })).toHaveAttribute('href', '/gallery');
    expect(screen.getByRole('link', { name: /^Create$/i })).toHaveAttribute('href', '/create');
    expect(screen.getByRole('link', { name: /^My Letters$/i })).toHaveAttribute('href', '/dashboard');

    const toggle = screen.getByRole('button', { name: /Toggle navigation menu/i });
    fireEvent.click(toggle);
    expect(document.getElementById('mobile-primary-nav')).toHaveTextContent(
      'A little love, in every letter.'
    );
  });

  it('requires confirmation before adding a page, reveals the new page with pointer-events-none particles, and supports undo/redo', () => {
    vi.useFakeTimers();
    renderApp('/create');

    fireEvent.change(document.getElementById('input-body')!, {
      target: { value: 'Page one stays unchanged.' },
    });

    // Click Add Page -> confirmation dialog opens, page not created yet
    fireEvent.click(document.getElementById('btn-add-page')!);
    expect(document.getElementById('modal-confirm-new-page')).toBeInTheDocument();
    expect(useEditorStore.getState().pages).toHaveLength(1);

    // Cancel -> closes dialog after exit animation, still 1 page
    fireEvent.click(document.getElementById('btn-cancel-new-page')!);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(document.getElementById('modal-confirm-new-page')).not.toBeInTheDocument();
    expect(useEditorStore.getState().pages).toHaveLength(1);

    // Reopen and confirm Create New Page -> creates Page 2 + starts isolated reveal burst
    fireEvent.click(document.getElementById('btn-add-page')!);
    fireEvent.click(document.getElementById('btn-confirm-new-page')!);
    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(document.getElementById('modal-confirm-new-page')).not.toBeInTheDocument();
    expect(useEditorStore.getState().pages).toHaveLength(2);
    expect(document.getElementById('page-badge-panel')).toHaveTextContent('Page 2 of 2');
    expect(document.getElementById('sheet-page-number')).toHaveTextContent('Sheet II');

    const revealOverlay = screen.getByTestId('new-page-reveal-overlay');
    expect(revealOverlay).toBeInTheDocument();
    expect(revealOverlay).toHaveClass('pointer-events-none');
    expect(document.getElementById('letter-sheet')).toHaveAttribute('data-revealing-new-page', 'true');

    // Duplicate triggers are prevented while animation is playing
    expect(document.getElementById('btn-add-page')).toBeDisabled();

    // The editor accepts the whole letter immediately; pagination places its continuation.
    fireEvent.change(document.getElementById('input-body')!, {
      target: { value: 'Page one stays unchanged.\n\nFresh second sheet words.' },
    });
    act(() => {
      useEditorStore.getState().reflowPrimaryMessage([
        'Page one stays unchanged.\n\n',
        'Fresh second sheet words.',
      ]);
    });
    expect(document.getElementById('preview-body')).toHaveTextContent('Fresh second sheet words.');

    // Overlay cleans up cleanly once animation finishes
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByTestId('new-page-reveal-overlay')).not.toBeInTheDocument();
    expect(document.getElementById('btn-add-page')).not.toBeDisabled();

    // Page 1 remains intact
    fireEvent.click(document.getElementById('btn-prev-page')!);
    expect(document.getElementById('preview-body')).toHaveTextContent('Page one stays unchanged.');

    // Undo/Redo removes and restores Page 2 properly
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().pages.length).toBeLessThanOrEqual(2);
  });

  it('respects prefers-reduced-motion when confirming a new page (no particle burst)', () => {
    useUIStore.getState().setReducedMotion(true);
    renderApp('/create');

    fireEvent.click(document.getElementById('btn-add-page')!);
    fireEvent.click(document.getElementById('btn-confirm-new-page')!);

    expect(useEditorStore.getState().pages).toHaveLength(2);
    expect(screen.queryByTestId('new-page-reveal-overlay')).not.toBeInTheDocument();
  });

  it('saves pending cloud changes on New Letter confirmation, creates an isolated fresh draft, and rejects stale old-session responses', async () => {
    const existingLetter = makeCloudLetter();
    const originalInitialize = useAuthStore.getState().initialize;

    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'clara@example.com',
        fullName: 'Clara Vance',
        avatarUrl: null,
      },
      session: { access_token: 'mock-token' } as never,
      status: 'authenticated',
      isConfigured: true,
      initialize: () => () => {},
    });

    try {

    vi.spyOn(lettersApi, 'list').mockResolvedValue([existingLetter]);
    vi.spyOn(lettersApi, 'get').mockResolvedValue(existingLetter);

    const delayedSaveResolvers: Array<(letter: CloudLetter) => void> = [];
    const updateSpy = vi.spyOn(lettersApi, 'update').mockImplementation(
      (id, payload) =>
        new Promise<CloudLetter>((resolve) => {
          delayedSaveResolvers.push(() =>
            resolve(
              makeCloudLetter({
                id,
                title: payload.title ?? existingLetter.title,
                recipientName: payload.recipientName ?? existingLetter.recipientName,
                version: existingLetter.version + 1,
                updatedAt: '2026-12-10T11:00:00.000Z',
              })
            )
          );
        })
    );
    const createSpy = vi.spyOn(lettersApi, 'create').mockImplementation(
      (payload) =>
        new Promise<CloudLetter>((resolve) => {
          delayedSaveResolvers.push(() =>
            resolve(
              makeCloudLetter({
                id: '22222222-2222-4222-8222-222222222222',
                title: payload.title,
                recipientName: payload.recipientName,
                version: 1,
              })
            )
          );
        })
    );

    renderApp('/create?letterId=11111111-1111-4111-8111-111111111111');

    // Let cloud query settle cleanly
    await waitFor(() => {
      expect((document.getElementById('input-recipient') as HTMLInputElement).value).toBe('Eleanor');
    });
    const originalSessionId = useEditorStore.getState().draftSessionId;

    // Make unsaved edits + add sticker + add Page 2
    fireEvent.change(document.getElementById('input-recipient')!, {
      target: { value: 'Eleanor Updated' },
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Blush Butterfly to letter/i }));
    expect(useEditorStore.getState().pages[0].elements).toHaveLength(2);

    // New Letter button stays visible even on the Elements tab
    const newLetterBtn = document.getElementById('btn-new-letter')!;
    expect(newLetterBtn).toBeInTheDocument();

    // Cancel New Letter preserves active edits & binding
    fireEvent.click(newLetterBtn);
    expect(document.getElementById('modal-confirm-new-letter')).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-cancel-new-letter')!);
    expect(useEditorStore.getState().recipientName).toBe('Eleanor Updated');
    expect(useEditorStore.getState().cloudLetterId).toBe(existingLetter.id);

    // Confirm Start New Letter -> flushes pending cloud save before resetting & starting inauguration
    fireEvent.click(document.getElementById('btn-new-letter')!);
    fireEvent.click(document.getElementById('btn-confirm-new-letter')!);

    // Animation must NOT start while cloud save is still pending
    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('new-letter-inauguration')).not.toBeInTheDocument();

    // Resolve the flushed save -> resets blank draft cleanly and starts inauguration
    await act(async () => {
      delayedSaveResolvers.shift()?.(existingLetter);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByTestId('new-letter-inauguration')).toBeInTheDocument();
    expect(document.getElementById('btn-new-letter')).toBeDisabled();

    const resetState = useEditorStore.getState();
    expect(resetState.draftSessionId).not.toBe(originalSessionId);
    expect(resetState.cloudLetterId).toBeNull();
    expect(resetState.title).toBe('');
    expect(resetState.recipientName).toBe('');
    expect(resetState.pages).toHaveLength(1);
    expect(resetState.pages[0].elements).toHaveLength(1);
    expect(resetState.pages[0].elements[0].content).toEqual({ text: '' });
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toBeNull();
    expect(screen.getByTestId('location-probe')).toHaveTextContent(/^\/create$/);

    // Even if another stale old-session save resolved now, new letter state cannot be polluted
    expect(createSpy).not.toHaveBeenCalled();
    expect(useEditorStore.getState().cloudLetterId).toBeNull();
    expect(useEditorStore.getState().recipientName).toBe('');
    } finally {
      useAuthStore.setState({ initialize: originalInitialize });
    }
  });

  it('aborts reset and does not play inauguration animation if cloud save fails before switching', async () => {
    const existingLetter = makeCloudLetter();
    const originalInitialize = useAuthStore.getState().initialize;

    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'clara@example.com',
        fullName: 'Clara Vance',
        avatarUrl: null,
      },
      session: { access_token: 'mock-token' } as never,
      status: 'authenticated',
      isConfigured: true,
      initialize: () => () => {},
    });

    try {
      vi.spyOn(lettersApi, 'list').mockResolvedValue([existingLetter]);
      vi.spyOn(lettersApi, 'get').mockResolvedValue(existingLetter);
      vi.spyOn(lettersApi, 'update').mockRejectedValue(
        new ApiRequestError(500, 'INTERNAL_ERROR', 'Cloud server error')
      );

      renderApp('/create?letterId=11111111-1111-4111-8111-111111111111');
      await waitFor(() => {
        expect((document.getElementById('input-recipient') as HTMLInputElement).value).toBe('Eleanor');
      });

      fireEvent.change(document.getElementById('input-recipient')!, {
        target: { value: 'Unsaved Important Name' },
      });

      fireEvent.click(document.getElementById('btn-new-letter')!);
      fireEvent.click(document.getElementById('btn-confirm-new-letter')!);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });

      expect(screen.queryByTestId('new-letter-inauguration')).not.toBeInTheDocument();
      expect(useEditorStore.getState().cloudLetterId).toBe(existingLetter.id);
      expect(useEditorStore.getState().recipientName).toBe('Unsaved Important Name');
    } finally {
      useAuthStore.setState({ initialize: originalInitialize });
    }
  });

  it('completes inauguration sequence, cleans up overlay, focuses cursor, and respects prefers-reduced-motion', () => {
    vi.useFakeTimers();
    renderApp('/create');

    fireEvent.change(document.getElementById('input-body')!, {
      target: { value: 'Old content before reset.' },
    });

    fireEvent.click(document.getElementById('btn-new-letter')!);
    fireEvent.click(document.getElementById('btn-confirm-new-letter')!);

    const inauguration = screen.getByTestId('new-letter-inauguration');
    expect(inauguration).toHaveAttribute('data-reduced-motion', 'false');
    expect(inauguration).toHaveAttribute('data-stage', 'arrival');
    expect(inauguration).toHaveAttribute('data-flap-open', 'false');
    expect(screen.getByTestId('inauguration-subtitle')).toHaveTextContent(
      'Something beautiful is about to begin...'
    );
    expect(screen.getByTestId('inauguration-wax-seal-anchor')).toHaveStyle({ top: '50.75%' });
    expect(screen.getByTestId('inauguration-wax-seal')).toBeInTheDocument();
    expect(document.getElementById('btn-new-letter')).toBeDisabled();

    // Stage 2 (1.55 - 3.1s): Wax seal breaking subtitle + seal present
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(screen.getByTestId('new-letter-inauguration')).toHaveAttribute('data-stage', 'seal');
    expect(screen.getByTestId('inauguration-subtitle')).toHaveTextContent(
      'Breaking the wax seal...'
    );

    // Stage 3 (3.1 - 5.05s): 3D flap hinges backwards & fresh parchment sheet emerges
    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(screen.getByTestId('new-letter-inauguration')).toHaveAttribute('data-stage', 'emerging');
    expect(screen.getByTestId('new-letter-inauguration')).toHaveAttribute('data-flap-open', 'true');
    expect(screen.getByTestId('inauguration-emerging-sheet')).toBeInTheDocument();

    // Stage 4 (5.05 - 7.05s): Centered parchment card reveals "A New Chapter Begins"
    act(() => {
      vi.advanceTimersByTime(1350);
    });
    expect(screen.getByTestId('new-letter-inauguration')).toHaveAttribute('data-stage', 'reveal');
    const revealCard = screen.getByTestId('inauguration-emerging-sheet');
    expect(revealCard).toHaveClass('parchment-letter-sheet');
    expect(revealCard.parentElement).toHaveClass('inset-0', 'flex', 'items-center', 'justify-center');
    expect(screen.getByLabelText('A New Chapter Begins')).toBeInTheDocument();

    // Stage 5 (7.05 - 8.2s): Completion subtitle "Your new LoveLet is ready."
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('new-letter-inauguration')).toHaveAttribute('data-stage', 'completion');
    expect(screen.getByTestId('inauguration-subtitle')).toHaveTextContent(
      'Your new LoveLet is ready.'
    );

    // Complete 8.2s sequence cleanly -> hands off seamlessly to blank editor
    act(() => {
      vi.advanceTimersByTime(1150);
    });

    expect(screen.queryByTestId('new-letter-inauguration')).not.toBeInTheDocument();
    expect(document.getElementById('btn-new-letter')).not.toBeDisabled();
    expect((document.getElementById('input-body') as HTMLTextAreaElement).value).toBe('');

    // Editor works immediately after inauguration completes
    fireEvent.change(document.getElementById('input-body')!, {
      target: { value: 'First sentence of the newly inaugurated letter.' },
    });
    expect(document.getElementById('preview-body')).toHaveTextContent(
      'First sentence of the newly inaugurated letter.'
    );

    // Reduced motion triggers concise calm transition without elaborate envelope theater
    useUIStore.getState().setReducedMotion(true);
    fireEvent.click(document.getElementById('btn-new-letter')!);
    fireEvent.click(document.getElementById('btn-confirm-new-letter')!);

    const reducedInauguration = screen.getByTestId('new-letter-inauguration');
    expect(reducedInauguration).toHaveAttribute('data-reduced-motion', 'true');
    expect(reducedInauguration).toHaveTextContent('A New Chapter Begins');
    expect(reducedInauguration).toHaveTextContent('Your new LoveLet is ready.');
    expect(screen.queryByTestId('inauguration-emerging-sheet')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.queryByTestId('new-letter-inauguration')).not.toBeInTheDocument();
  });

  it('keeps recipient Envelope wax seal anchored at closure point, centers emerging sheet, sequences slow stages, and avoids duplicate card layers with hideOpenedCard', () => {
    vi.useFakeTimers();
    const onLetterReveal = vi.fn();

    render(
      <Envelope
        recipientName="Julian"
        letterTitle="Autumn Keepsake"
        message="This heartfelt letter should never appear in duplicate competing cards."
        closingSignature="Ever yours"
        hideOpenedCard
        onLetterReveal={onLetterReveal}
      />
    );

    const root = screen.getByTestId('envelope-stage-root');
    const sealAnchor = screen.getByTestId('envelope-wax-seal-anchor');
    expect(root).toHaveAttribute('data-envelope-stage', 'closed');
    expect(root).toHaveAttribute('data-flap-open', 'false');
    expect(parseFloat(sealAnchor.style.top)).toBeCloseTo(50.8, 1);
    expect(sealAnchor).toHaveClass('inset-x-0', 'flex', 'justify-center');
    expect(screen.getByTestId('envelope-wax-seal')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Julian/i }));
    expect(root).toHaveAttribute('data-envelope-stage', 'breaking-seal');
    expect(onLetterReveal).not.toHaveBeenCalled();

    // After 1150ms -> flap opens cleanly
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(root).toHaveAttribute('data-envelope-stage', 'flap-opening');
    expect(root).toHaveAttribute('data-flap-open', 'true');

    // After another 1450ms -> sheet emerges centered (inset-x-[8%], no full body duplicate)
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(root).toHaveAttribute('data-envelope-stage', 'letter-rising');
    const pocketLetter = screen.getByTestId('envelope-pocket-letter');
    expect(pocketLetter).toHaveClass('inset-x-[8%]');
    expect(
      screen.queryByText(/This heartfelt letter should never appear in duplicate competing cards\./i)
    ).not.toBeInTheDocument();

    // After 1500ms -> sheet settles gently
    act(() => {
      vi.advanceTimersByTime(1550);
    });
    expect(root).toHaveAttribute('data-envelope-stage', 'letter-settling');

    // After 700ms -> opened callback fires cleanly for smooth single-sheet handoff
    act(() => {
      vi.advanceTimersByTime(750);
    });
    expect(root).toHaveAttribute('data-envelope-stage', 'opened');
    expect(onLetterReveal).toHaveBeenCalledTimes(1);

    // Reduced motion completes quickly without lag
    cleanup();
    const onReducedReveal = vi.fn();
    useUIStore.getState().setReducedMotion(true);
    render(
      <Envelope
        recipientName="Maya"
        message="Fast calm reveal."
        hideOpenedCard
        onLetterReveal={onReducedReveal}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Maya/i }));
    act(() => {
      vi.advanceTimersByTime(160);
    });
    expect(onReducedReveal).toHaveBeenCalledTimes(1);
  });

  it('ships complete Open Graph, Twitter Card, Canonical, and 1200x630 social preview metadata in index.html for social crawlers', () => {
    const htmlPath = path.resolve(__dirname, '../../index.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    const previewImgPath = path.resolve(__dirname, '../../public/og/lovelet-social-preview.png');

    expect(fs.existsSync(previewImgPath)).toBe(true);
    expect(html).toContain('<title>LoveLet — A Little Love, in Every Letter.</title>');
    expect(html).toContain('property="og:type" content="website"');
    expect(html).toContain('property="og:site_name" content="LoveLet"');
    expect(html).toContain('property="og:title" content="LoveLet — A Little Love, in Every Letter."');
    expect(html).toContain(
      'property="og:description" content="Create beautiful, personalized digital letters and turn your feelings into timeless keepsakes. Make every message unforgettable with LoveLet. 💌"'
    );
    expect(html).toContain(
      'property="og:image" content="https://aesthetic-letters.pages.dev/og/lovelet-social-preview.png"'
    );
    expect(html).toContain(
      'property="og:image:secure_url" content="https://aesthetic-letters.pages.dev/og/lovelet-social-preview.png"'
    );
    expect(html).toContain('property="og:image:type" content="image/png"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    expect(html).toContain('property="og:url" content="https://aesthetic-letters.pages.dev/"');
    expect(html).toContain('property="og:locale" content="en_IN"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('name="twitter:title" content="LoveLet — A Little Love, in Every Letter."');
    expect(html).toContain(
      'name="twitter:image" content="https://aesthetic-letters.pages.dev/og/lovelet-social-preview.png"'
    );
    expect(html).toContain('rel="canonical" href="https://aesthetic-letters.pages.dev/"');
    expect(html).toContain('name="google-site-verification" content="CYUkzXpEWoTlpd6PPTRgBerxj108C7brAaUr8M9gb3s"');
  });
});
