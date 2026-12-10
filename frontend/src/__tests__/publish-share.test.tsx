import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CloudLetter, CloudLetterSummary, PublicLetterView } from '@letters/shared';
import FallingParticles from '../components/FallingParticles';
import EnvelopeModal from '../components/editor/EnvelopeModal';
import QrCodeCard from '../components/share/QrCodeCard';
import ShareLetterPanel from '../components/share/ShareLetterPanel';
import {
  buildPublicLetterUrl,
  DEVELOPMENT_PUBLIC_APP_ORIGIN,
  PRODUCTION_PUBLIC_APP_ORIGIN,
  resolvePublicShareOrigin,
} from '../lib/shareLinks';
import { useUIStore } from '../stores/ui';
import {
  ApiRequestError,
  lettersApi,
  parseRetryAfterSeconds,
  publicLettersApi,
} from '../lib/api';
import { generateQrMatrix } from '../lib/qrCode';
import { createAppQueryClient, shouldRetryAppQuery } from '../lib/queryClient';
import { PRODUCTION_API_BASE_URL, resolveApiBaseUrl } from '../lib/supabase';
import CreatePage from '../pages/Create';
import DashboardPage from '../pages/Dashboard';
import RecipientLetterPage from '../pages/RecipientLetter';
import { useAuthStore } from '../stores/auth';
import { useEditorStore } from '../stores/editor';

function renderWithProviders(ui: React.ReactElement, initialEntries: string[]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

function makeSampleCloudLetter(overrides: Partial<CloudLetter> = {}): CloudLetter {
  return {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    ownerId: 'user-1',
    title: 'Midnight Letter',
    recipientName: 'Maya',
    templateId: 'birthday',
    templateType: 'birthday',
    status: 'draft',
    isPublic: false,
    envelopeConfig: {
      envelopeColor: '#FFF9E8',
      waxSealColor: '#FF3EA5',
      waxSealType: 'flower',
    },
    environmentalEffect: 'both',
    musicUrl: null,
    content: {
      closingSignature: 'Always, Elena',
      activePageId: 'page-1',
      selectedElementId: 'el-1',
      pages: [
        {
          id: 'page-1',
          letterId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          orderIndex: 0,
          layoutType: 'centered',
          backgroundConfig: { color: '#FFF4E2', texture: 'paper-dots', botanicalTrim: true },
          elements: [
            {
              id: 'el-1',
              pageId: 'page-1',
              type: 'text',
              content: { text: 'First page memory under lantern light.' },
              styleConfig: { fontFamily: 'body', fontSize: 'md', italic: false },
              orderIndex: 0,
            },
          ],
        },
      ],
    },
    version: 1,
    lastAutoSavedAt: '2026-12-08T10:00:00.000Z',
    publishedAt: null,
    shareToken: null,
    createdAt: '2026-12-08T10:00:00.000Z',
    updatedAt: '2026-12-08T10:00:00.000Z',
    ...overrides,
  };
}

describe('Publish, Share, QR Code & Public Recipient Experience (/v/:token)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    cleanup();
  });

  it('generates valid ISO QR matrices for recipient share URLs and renders QrCodeCard SVG', () => {
    const shareUrl = 'https://aestheticletters.app/v/AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-abcde';
    const matrix = generateQrMatrix(shareUrl);

    expect(matrix.version).toBeGreaterThanOrEqual(4);
    expect(matrix.size).toBe(matrix.version * 4 + 17);
    // Top-left 7x7 finder outer corners dark
    expect(matrix.modules[0][0]).toBe(true);
    expect(matrix.modules[0][6]).toBe(true);
    expect(matrix.modules[6][0]).toBe(true);
    expect(matrix.modules[6][6]).toBe(true);
    // Mandatory dark module at (4 * V + 9, 8)
    expect(matrix.modules[4 * matrix.version + 9][8]).toBe(true);
    // Timing strip alternates on col 6 row 8..size-9
    expect(matrix.modules[8][6]).toBe(true);
    expect(matrix.modules[9][6]).toBe(false);

    render(<QrCodeCard url={shareUrl} label="Scan keepsake" />);
    expect(screen.getByRole('img', { name: /QR code for Scan keepsake/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save QR/i })).toBeInTheDocument();
  });

  it('completes Save -> Seal -> Confirm & Publish -> Share Link + QR flow from Editor modal', async () => {
    useAuthStore.setState({
      user: { id: 'user-1', email: 'elena@example.com', fullName: 'Elena Vance', avatarUrl: null },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });

    const draftLetter = makeSampleCloudLetter();
    const publishedToken = 'SecureRandomToken_1234567890_abcdefghijklmn';
    const publishedLetter = makeSampleCloudLetter({
      status: 'published',
      isPublic: true,
      publishedAt: '2026-12-08T12:00:00.000Z',
      shareToken: publishedToken,
      version: 2,
    });

    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    vi.spyOn(lettersApi, 'get').mockResolvedValue(draftLetter);
    const publishSpy = vi.spyOn(lettersApi, 'publish').mockResolvedValue({
      letter: publishedLetter,
      shareToken: publishedToken,
    });

    renderWithProviders(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>,
      [`/create?letterId=${draftLetter.id}`]
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue('Midnight Letter')).toBeInTheDocument();
    });

    // Open Seal Your Letter modal
    fireEvent.click(document.getElementById('btn-continue-envelope')!);
    expect(screen.getByRole('dialog', { name: /Seal Your Letter/i })).toBeInTheDocument();

    // Publish & Share requires explicit confirmation (never auto-publishes)
    fireEvent.click(screen.getByRole('button', { name: /Publish & Share/i }));
    expect(screen.getByText(/Ready to Publish & Share\?/i)).toBeInTheDocument();
    expect(publishSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Confirm & Publish/i }));

    await waitFor(() => {
      expect(publishSpy).toHaveBeenCalledWith(draftLetter.id);
    });

    await waitFor(() => {
      expect(screen.getByText(/Published & Ready to Share/i)).toBeInTheDocument();
    });

    const urlInput = screen.getByLabelText(/Private Recipient Link/i) as HTMLInputElement;
    expect(urlInput.value).toContain(`/v/${publishedToken}`);
    expect(screen.getByRole('img', { name: /QR code for Scan to open/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/?text=')
    );
  });

  it('lets a logged-out recipient unseal and read multi-page published letters at /v/:token and handles revoked links', async () => {
    useAuthStore.setState({
      user: null,
      session: null,
      status: 'unauthenticated',
      error: null,
      isConfigured: true,
    });

    const multiPagePublicLetter: PublicLetterView = {
      title: 'Under Autumn Stars',
      recipientName: 'Julian',
      templateType: 'apology',
      envelopeConfig: {
        envelopeColor: '#F5E9D5',
        waxSealColor: '#2D5A27',
        waxSealType: 'heart',
      },
      environmentalEffect: 'both',
      musicUrl: null,
      closingSignature: 'Forever grateful, Maya',
      publishedAt: '2026-12-08T12:00:00.000Z',
      pages: [
        {
          id: 'p1',
          letterId: 'l1',
          orderIndex: 0,
          layoutType: 'centered',
          backgroundConfig: { color: '#F5E9D5', texture: 'parchment', botanicalTrim: true },
          elements: [
            {
              id: 'e1',
              pageId: 'p1',
              type: 'text',
              content: { text: 'Page one heartfelt apology note.' },
              styleConfig: { fontFamily: 'display', fontSize: 'lg', italic: true },
              orderIndex: 0,
            },
          ],
        },
        {
          id: 'p2',
          letterId: 'l1',
          orderIndex: 1,
          layoutType: 'centered',
          backgroundConfig: { color: '#F5E9D5', texture: 'parchment', botanicalTrim: true },
          elements: [
            {
              id: 'e2',
              pageId: 'p2',
              type: 'text',
              content: { text: 'Page two keepsake postscript.' },
              styleConfig: { fontFamily: 'display', fontSize: 'lg', italic: false },
              orderIndex: 0,
            },
          ],
        },
      ],
    };

    const token = 'ValidRecipientToken_1234567890_abcdefghijklm';
    const getByTokenSpy = vi
      .spyOn(publicLettersApi, 'getByToken')
      .mockResolvedValueOnce(multiPagePublicLetter)
      .mockRejectedValueOnce(
        new ApiRequestError(
          404,
          'LETTER_UNAVAILABLE',
          'This keepsake link is unavailable, unpublished, or has been revoked.'
        )
      );

    renderWithProviders(
      <Routes>
        <Route path="/v/:token" element={<RecipientLetterPage />} />
      </Routes>,
      [`/v/${token}`]
    );

    await waitFor(() => {
      expect(getByTokenSpy).toHaveBeenCalledWith(token);
      expect(screen.getByText(/For Julian/i)).toBeInTheDocument();
    });

    const envelopeBody = screen.getByTestId('envelope-body');
    const closureYPercent = `${envelopeBody.getAttribute('data-closure-y-percent')}%`;
    expect(screen.getByTestId('envelope-upper-flap')).toHaveStyle({
      height: closureYPercent,
    });
    expect(screen.getByTestId('envelope-wax-seal-anchor')).toHaveStyle({
      top: closureYPercent,
    });

    // Recipient breaks the wax seal to open
    fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Julian/i }));
    expect(screen.getByTestId('envelope-stage-root')).toHaveAttribute(
      'data-envelope-stage',
      'breaking-seal'
    );

    await waitFor(
      () => {
        expect(screen.getByTestId('envelope-stage-root')).toHaveAttribute(
          'data-envelope-stage',
          'letter-settling'
        );
      },
      { timeout: 6000 }
    );

    await waitFor(
      () => {
        expect(screen.getByTestId('envelope-stage-root')).toHaveAttribute(
          'data-envelope-stage',
          'opened'
        );
        expect(screen.getByTestId('envelope-pocket-letter')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    await waitFor(
      () => {
        expect(screen.getByText(/Page one heartfelt apology note\./i)).toBeInTheDocument();
        expect(screen.getAllByText(/Page one heartfelt apology note\./i)).toHaveLength(1);
      },
      { timeout: 7000 }
    );

    // Multi-page sheet switching works after stationery sheet reveals
    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: /Sheet II/i })).toBeInTheDocument();
      },
      { timeout: 7000 }
    );
    fireEvent.click(screen.getByRole('button', { name: /Sheet II/i }));
    expect(screen.getByText(/Page two keepsake postscript\./i)).toBeInTheDocument();
    expect(screen.getByText(/Forever grateful, Maya/i)).toBeInTheDocument();

    // Revoked / unavailable link renders graceful fallback
    cleanup();
    renderWithProviders(
      <Routes>
        <Route path="/v/:token" element={<RecipientLetterPage />} />
      </Routes>,
      ['/v/RevokedOrInvalidToken_1234567890_abcdefgh']
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /This keepsake link is unavailable/i })
      ).toBeInTheDocument();
    });
  }, 15000);

  it('supports Draft, Published, and Unpublished tabs plus Share, QR, and Unpublish/Revoke in My Letters', async () => {
    useAuthStore.setState({
      user: { id: 'user-1', email: 'elena@example.com', fullName: 'Elena Vance', avatarUrl: null },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });

    const token = 'LivePublishedToken_1234567890_abcdefghijklmn';
    const draftSummary: CloudLetterSummary = {
      id: '11111111-1111-4111-8111-111111111111',
      ownerId: 'user-1',
      title: 'Fresh Draft',
      recipientName: 'Sam',
      templateType: 'birthday',
      status: 'draft',
      version: 1,
      lastAutoSavedAt: null,
      publishedAt: null,
      shareToken: null,
      createdAt: '2026-12-08T09:00:00.000Z',
      updatedAt: '2026-12-08T09:00:00.000Z',
    };

    const publishedSummary: CloudLetterSummary = {
      id: '22222222-2222-4222-8222-222222222222',
      ownerId: 'user-1',
      title: 'Live Celebration',
      recipientName: 'Maya',
      templateType: 'birthday',
      status: 'published',
      version: 2,
      lastAutoSavedAt: null,
      publishedAt: '2026-12-08T10:00:00.000Z',
      shareToken: token,
      createdAt: '2026-12-08T10:00:00.000Z',
      updatedAt: '2026-12-08T10:00:00.000Z',
    };

    const unpublishedSummary: CloudLetterSummary = {
      id: '33333333-3333-4333-8333-333333333333',
      ownerId: 'user-1',
      title: 'Archived Keepsake',
      recipientName: 'Kai',
      templateType: 'apology',
      status: 'draft',
      version: 3,
      lastAutoSavedAt: null,
      publishedAt: '2026-12-07T10:00:00.000Z',
      shareToken: null,
      createdAt: '2026-12-07T10:00:00.000Z',
      updatedAt: '2026-12-08T08:00:00.000Z',
    };

    vi.spyOn(lettersApi, 'list').mockResolvedValue([
      draftSummary,
      publishedSummary,
      unpublishedSummary,
    ]);

    const unpublishSpy = vi.spyOn(lettersApi, 'unpublish').mockResolvedValue({
      letter: makeSampleCloudLetter({
        id: publishedSummary.id,
        title: publishedSummary.title,
        recipientName: publishedSummary.recipientName,
        status: 'draft',
        isPublic: false,
        publishedAt: publishedSummary.publishedAt!,
        shareToken: null,
        version: 3,
      }),
      revokedLinksCount: 1,
    });

    renderWithProviders(
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>,
      ['/dashboard']
    );

    await waitFor(() => {
      expect(screen.getByText('Fresh Draft')).toBeInTheDocument();
      expect(screen.getByText('Live Celebration')).toBeInTheDocument();
      expect(screen.getByText('Archived Keepsake')).toBeInTheDocument();
    });

    // Unpublished filter works cleanly
    fireEvent.click(screen.getByRole('button', { name: /^Unpublished\b/i }));
    await waitFor(() => {
      expect(screen.queryByText('Fresh Draft')).not.toBeInTheDocument();
      expect(screen.queryByText('Live Celebration')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Archived Keepsake')).toBeInTheDocument();

    // Switch to Published and open Share/QR modal
    fireEvent.click(screen.getByRole('button', { name: /^Published\b/i }));
    await waitFor(() => {
      expect(screen.getByText('Live Celebration')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Share and QR code for Live Celebration/i }));
    expect(screen.getByRole('dialog', { name: /Live Celebration/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /QR code for Scan to open/i })).toBeInTheDocument();

    // Unpublish & revoke access with confirmation
    fireEvent.click(screen.getByRole('button', { name: /Unpublish & Revoke Link/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Revoke/i }));

    await waitFor(() => {
      expect(unpublishSpy).toHaveBeenCalledWith(publishedSummary.id);
    });
    expect(screen.getByText(/Revoked public access for "Live Celebration"/i)).toBeInTheDocument();
  });

  it('handles HTTP 429 cleanly with Retry-After, never auto-retries 429, and keeps states mutually exclusive', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });

    // Unit-check header parsing and retry rules
    expect(parseRetryAfterSeconds(new Headers({ 'Retry-After': '15' }))).toBe(15);
    expect(parseRetryAfterSeconds(new Headers({ 'RateLimit-Reset': '25' }))).toBe(25);
    expect(shouldRetryAppQuery(0, new ApiRequestError(429, 'RATE_LIMIT_EXCEEDED', 'Too many'))).toBe(
      false
    );
    expect(shouldRetryAppQuery(0, new ApiRequestError(404, 'LETTER_UNAVAILABLE', 'Missing'))).toBe(
      false
    );
    expect(shouldRetryAppQuery(0, new ApiRequestError(503, 'SERVICE_UNAVAILABLE', 'Down'))).toBe(
      true
    );

    const token = 'RateLimitTestToken_1234567890_abcdefghijklm';
    const validLetter: PublicLetterView = {
      title: 'Calm Evening',
      recipientName: 'Sora',
      templateType: 'birthday',
      envelopeConfig: {
        envelopeColor: '#FFF9E8',
        waxSealColor: '#FF3EA5',
        waxSealType: 'flower',
      },
      environmentalEffect: 'none',
      musicUrl: null,
      closingSignature: 'Warmly',
      publishedAt: '2026-12-08T12:00:00.000Z',
      pages: [
        {
          id: 'p1',
          letterId: 'l1',
          orderIndex: 0,
          layoutType: 'centered',
          backgroundConfig: { color: '#FFF4E2', texture: 'paper-dots', botanicalTrim: false },
          elements: [
            {
              id: 'e1',
              pageId: 'p1',
              type: 'text',
              content: { text: 'Recovered gracefully after pause.' },
              styleConfig: {},
              orderIndex: 0,
            },
          ],
        },
      ],
    };

    const getByTokenSpy = vi
      .spyOn(publicLettersApi, 'getByToken')
      .mockRejectedValueOnce(
        new ApiRequestError(
          429,
          'RATE_LIMIT_EXCEEDED',
          'Too many requests, please try again shortly.',
          undefined,
          2
        )
      )
      .mockResolvedValueOnce(validLetter);

    const appQueryClient = createAppQueryClient();
    render(
      <QueryClientProvider client={appQueryClient}>
        <MemoryRouter initialEntries={[`/v/${token}`]}>
          <Routes>
            <Route path="/v/:token" element={<RecipientLetterPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Taking a quiet pause/i })).toBeInTheDocument();
    });

    // Must NOT auto-retry 429 and must NOT show unavailable card or letter alongside 429
    expect(getByTokenSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole('heading', { name: /This keepsake link is unavailable/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/For Sora/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('retry-after-countdown')).toHaveTextContent('Available to retry in 2s');

    const retryBtn = screen.getByRole('button', { name: /Try Again \(2s\)/i });
    expect(retryBtn).toBeDisabled();

    // Advance cooldown 2 seconds so retry button becomes enabled
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    const readyRetryBtn = screen.getByRole('button', { name: /^Try Again$/i });
    expect(readyRetryBtn).not.toBeDisabled();

    fireEvent.click(readyRetryBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /For Sora/i })).toBeInTheDocument();
    });

    expect(getByTokenSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('heading', { name: /Taking a quiet pause/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /This keepsake link is unavailable/i })
    ).not.toBeInTheDocument();
  });

  it('prevents duplicate public requests under React StrictMode and window focus, and isolates 5xx server errors', async () => {
    const token = 'StrictModeDedupToken_1234567890_abcdefghijk';
    const validLetter: PublicLetterView = {
      title: 'Single Fetch Keepsake',
      recipientName: 'Kai',
      templateType: 'apology',
      envelopeConfig: {
        envelopeColor: '#F5E9D5',
        waxSealColor: '#2D5A27',
        waxSealType: 'heart',
      },
      environmentalEffect: 'none',
      musicUrl: null,
      closingSignature: 'Truly',
      publishedAt: '2026-12-08T12:00:00.000Z',
      pages: [],
    };

    const getByTokenSpy = vi
      .spyOn(publicLettersApi, 'getByToken')
      .mockResolvedValueOnce(validLetter)
      .mockRejectedValueOnce(
        new ApiRequestError(503, 'SERVICE_UNAVAILABLE', 'Temporary backend maintenance')
      );

    const appQueryClient = createAppQueryClient();
    const ui = (
      <React.StrictMode>
        <QueryClientProvider client={appQueryClient}>
          <MemoryRouter initialEntries={[`/v/${token}`]}>
            <Routes>
              <Route path="/v/:token" element={<RecipientLetterPage />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </React.StrictMode>
    );

    const { rerender } = render(ui);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /For Kai/i })).toBeInTheDocument();
    });

    // StrictMode mount + rerender + focus/online events must NOT fire duplicate requests
    fireEvent(window, new Event('focus'));
    fireEvent(window, new Event('online'));
    rerender(ui);

    expect(getByTokenSpy).toHaveBeenCalledTimes(1);

    // Separate token hitting 503 renders server-error ONLY (never unavailable or previous letter)
    cleanup();
    const failClient = createAppQueryClient();
    render(
      <QueryClientProvider client={failClient}>
        <MemoryRouter initialEntries={['/v/ServerErrorToken_1234567890_abcdefghijklmn']}>
          <Routes>
            <Route path="/v/:token" element={<RecipientLetterPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(
      () => {
        expect(
          screen.getByRole('heading', { name: /We couldn't open this keepsake yet/i })
        ).toBeInTheDocument();
      },
      { timeout: 2500 }
    );
    expect(
      screen.queryByRole('heading', { name: /This keepsake link is unavailable/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /For Kai/i })).not.toBeInTheDocument();
  });

  it('reduces particle DOM nodes on compact viewports, respects reduced motion, and keeps EnvelopeModal mobile-safe', () => {
    const origInnerWidth = window.innerWidth;
    const origInnerHeight = window.innerHeight;

    try {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: 900 });
      const { container: desktopContainer, unmount: unmountDesktop } = render(
        <FallingParticles particleTypes={['maple', 'blossom']} density={1} includeSparkles />
      );
      const desktopParticles = desktopContainer.querySelectorAll('.botanical-particle').length;
      expect(desktopParticles).toBeGreaterThanOrEqual(40);
      unmountDesktop();

      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 });
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: 812 });
      const { container: mobileContainer, unmount: unmountMobile } = render(
        <FallingParticles particleTypes={['maple', 'blossom']} density={1} includeSparkles />
      );
      const mobileNodes = Array.from(mobileContainer.querySelectorAll('.botanical-particle'));
      expect(mobileNodes.length).toBeGreaterThan(0);
      expect(mobileNodes.length).toBeLessThan(desktopParticles);
      // Expensive CSS blur filters are disabled on narrow mobile viewports
      expect(
        mobileNodes.every((node) => !(node as HTMLElement).style.filter)
      ).toBe(true);
      unmountMobile();

      useUIStore.getState().setReducedMotion(true);
      const { container: reducedContainer } = render(
        <FallingParticles particleTypes={['maple', 'blossom']} density={1} includeSparkles />
      );
      expect(reducedContainer.querySelectorAll('.botanical-particle').length).toBe(0);
      useUIStore.getState().setReducedMotion(false);

      const { container: modalContainer } = render(
        <EnvelopeModal
          isOpen
          recipientName="Maya"
          letterTitle="Summer Postcard"
          message="Warm greetings from the coast."
          closingSignature="Love, Sam"
          templateId="birthday"
          envelopeConfig={{
            envelopeColor: '#76242B',
            waxSealColor: '#76242B',
            waxSealType: 'flower',
          }}
          environmentalEffect="both"
          onClose={() => undefined}
        />
      );
      const dialog = modalContainer.querySelector('#envelope-modal');
      expect(dialog).toHaveClass('items-start', 'sm:items-center', 'overflow-y-auto', 'overflow-x-hidden');
      // Only a single ambient FallingParticles layer is rendered inside the modal backdrop
      const particleWrappers = modalContainer.querySelectorAll('#envelope-modal .pointer-events-none .botanical-particle');
      expect(particleWrappers.length).toBeLessThan(35);
    } finally {
      useUIStore.getState().setReducedMotion(false);
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: origInnerWidth });
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: origInnerHeight });
    }
  });

  it('uses https://aesthetic-letters.pages.dev in production (never localhost) and keeps localhost available in development', async () => {
    const token = 'ProdShareToken_1234567890_abcdefghijklmnopqr';

    // Production falls back to deployed Cloudflare Pages domain even if localhost is present
    expect(
      resolvePublicShareOrigin({
        isProduction: true,
        windowOrigin: 'http://localhost:5173',
        configuredOrigin: '',
      })
    ).toBe(PRODUCTION_PUBLIC_APP_ORIGIN);
    expect(
      resolvePublicShareOrigin({
        isProduction: true,
        configuredOrigin: 'http://127.0.0.1:4173',
        windowOrigin: 'http://localhost:4173',
      })
    ).toBe(PRODUCTION_PUBLIC_APP_ORIGIN);
    expect(
      resolvePublicShareOrigin({
        isProduction: true,
        origin: 'http://localhost:5173',
        windowOrigin: 'http://localhost:5173',
      })
    ).toBe(PRODUCTION_PUBLIC_APP_ORIGIN);

    const prodUrl = buildPublicLetterUrl(token, {
      isProduction: true,
      windowOrigin: 'http://localhost:5173',
    });
    expect(prodUrl).toBe(`https://aesthetic-letters.pages.dev/v/${token}`);
    expect(prodUrl).not.toContain('localhost');

    // Production ALWAYS enforces https://aesthetic-letters.pages.dev even if a preview URL or env var is passed
    expect(
      buildPublicLetterUrl(token, {
        isProduction: true,
        configuredOrigin: 'https://preview-branch.aesthetic-letters.pages.dev/',
        origin: 'https://custom-other.example',
        windowOrigin: 'http://localhost:5173',
      })
    ).toBe(`https://aesthetic-letters.pages.dev/v/${token}`);

    // Development preserves localhost origin (and falls back cleanly to http://localhost:5173)
    expect(
      buildPublicLetterUrl(token, {
        isProduction: false,
        windowOrigin: 'http://localhost:5173',
      })
    ).toBe(`http://localhost:5173/v/${token}`);
    expect(
      resolvePublicShareOrigin({
        isProduction: false,
        windowOrigin: 'invalid-origin',
      })
    ).toBe(DEVELOPMENT_PUBLIC_APP_ORIGIN);

    // Copy Link, QR SVG download, WhatsApp Share, Native Share & Open Keepsake all share the same URL
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const origClipboard = navigator.clipboard;
    const origShare = navigator.share;

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: shareMock,
    });

    try {
      const expectedShareUrl = buildPublicLetterUrl(token);
      render(
        <ShareLetterPanel
          letterTitle="Moonlight Wishes"
          recipientName="Elena"
          isPublished
          shareToken={token}
          publishedAt="2026-12-08T12:00:00.000Z"
          onConfirmPublish={() => undefined}
        />
      );

      const urlInput = screen.getByLabelText(/Private Recipient Link/i) as HTMLInputElement;
      expect(urlInput.value).toBe(expectedShareUrl);

      // Copy Link copies exact shareUrl
      fireEvent.click(screen.getByRole('button', { name: /Copy Link/i }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith(expectedShareUrl);
      });

      // Native Share sends exact shareUrl
      fireEvent.click(screen.getByRole('button', { name: /Device Share/i }));
      await waitFor(() => {
        expect(shareMock).toHaveBeenCalledWith(
          expect.objectContaining({ url: expectedShareUrl })
        );
      });

      // WhatsApp & Open Keepsake links use exact shareUrl
      expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute(
        'href',
        expect.stringContaining(encodeURIComponent(expectedShareUrl))
      );
      expect(screen.getByRole('link', { name: /Open Keepsake/i })).toHaveAttribute(
        'href',
        expectedShareUrl
      );

      // QR Code SVG matches matrix generated directly for exact shareUrl & triggers SVG download cleanly
      const qrSvg = screen.getByRole('img', { name: /QR code for Scan to open/i });
      const expectedMatrix = generateQrMatrix(expectedShareUrl);
      expect(qrSvg).toHaveAttribute(
        'viewBox',
        `0 0 ${expectedMatrix.size + 8} ${expectedMatrix.size + 8}`
      );
    } finally {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: origClipboard });
      Object.defineProperty(navigator, 'share', { configurable: true, value: origShare });
    }
  });

  it('resolves production API base URL to https://aesthetic-letters-api.onrender.com/api (never localhost) and fetches public letters without auth', async () => {
    expect(resolveApiBaseUrl({ isProduction: true, configured: '' })).toBe(
      PRODUCTION_API_BASE_URL
    );
    expect(
      resolveApiBaseUrl({
        isProduction: true,
        configured: 'http://localhost:5001/api',
      })
    ).toBe(PRODUCTION_API_BASE_URL);
    expect(
      resolveApiBaseUrl({
        isProduction: true,
        configured: 'https://aesthetic-letters-api.onrender.com',
      })
    ).toBe(PRODUCTION_API_BASE_URL);
    expect(
      resolveApiBaseUrl({
        isProduction: false,
        configured: '',
      })
    ).toBe('http://localhost:5001/api');

    // Verify publicLettersApi.getByToken calls fetch with /public/letters/:token and NO Authorization header
    const token = 'LiveBackendLookupToken_1234567890_abcdefghij';
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            letter: {
              title: 'Across Oceans',
              recipientName: 'Julian',
              templateType: 'birthday',
              envelopeConfig: {
                envelopeColor: '#76242B',
                waxSealColor: '#76242B',
                waxSealType: 'flower',
              },
              environmentalEffect: 'both',
              musicUrl: null,
              closingSignature: 'Forever, Maya',
              publishedAt: '2026-12-08T12:00:00.000Z',
              pages: [],
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    try {
      const view = await publicLettersApi.getByToken(token);
      expect(view.title).toBe('Across Oceans');
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(calledUrl).toMatch(new RegExp(`/api/public/letters/${token}$`));
      expect(calledUrl).not.toContain('localhost:3000');
      expect(calledInit).toEqual({ method: 'GET' });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
