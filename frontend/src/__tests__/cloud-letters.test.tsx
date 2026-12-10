import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CloudLetter, CloudLetterSummary } from '@letters/shared';
import { ApiRequestError, lettersApi } from '../lib/api';
import CreatePage from '../pages/Create';
import DashboardPage from '../pages/Dashboard';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../stores/editor';

function makeCloudLetter(overrides: Partial<CloudLetter> = {}): CloudLetter {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    ownerId: 'user-1',
    title: 'Autumn Keepsake',
    recipientName: 'Clara',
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
      closingSignature: 'Warmly',
      activePageId: 'page-1',
      selectedElementId: 'el-1',
      pages: [
        {
          id: 'page-1',
          letterId: '11111111-1111-4111-8111-111111111111',
          orderIndex: 0,
          layoutType: 'centered',
          backgroundConfig: { color: '#FFF9E8', texture: 'paper-dots', botanicalTrim: true },
          elements: [
            {
              id: 'el-1',
              pageId: 'page-1',
              type: 'text',
              content: { text: 'Saved cloud body text.' },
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
    createdAt: '2026-12-08T10:00:00.000Z',
    updatedAt: '2026-12-08T10:00:00.000Z',
    ...overrides,
  };
}

function renderWithAppProviders(ui: React.ReactElement, initialEntries: string[]) {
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

describe('Phase 2 Cloud Letter Saving, Autosave, Recovery & Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'alice@example.com',
        fullName: 'Alice',
        avatarUrl: null,
      },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    cleanup();
  });

  it('debounces cloud autosave, creates once, then updates subsequent edits without duplicates', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });

    const listSpy = vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    const createdLetter = makeCloudLetter({ title: 'First Cloud Draft', version: 1 });
    const updatedLetter = makeCloudLetter({ title: 'Updated Cloud Draft', version: 2 });
    const createSpy = vi.spyOn(lettersApi, 'create').mockResolvedValue(createdLetter);
    const updateSpy = vi.spyOn(lettersApi, 'update').mockResolvedValue(updatedLetter);

    renderWithAppProviders(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>,
      ['/create']
    );

    await act(async () => {
      await Promise.resolve();
    });
    expect(listSpy).toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Letter title/i), {
      target: { value: 'First Cloud Draft' },
    });

    expect(document.getElementById('save-status')).toHaveTextContent('Unsaved changes');
    expect(createSpy).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(1450);
      await Promise.resolve();
    });

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(useEditorStore.getState().cloudLetterId).toBe(createdLetter.id);
    expect(useEditorStore.getState().cloudVersion).toBe(1);
    expect(document.getElementById('save-status')).toHaveTextContent(/Saved/i);

    fireEvent.change(screen.getByLabelText(/Letter title/i), {
      target: { value: 'Updated Cloud Draft' },
    });

    await act(async () => {
      vi.advanceTimersByTime(1450);
      await Promise.resolve();
    });

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy).toHaveBeenCalledWith(
      createdLetter.id,
      expect.objectContaining({
        title: 'Updated Cloud Draft',
        expectedVersion: 1,
        isAutoSave: true,
      })
    );
    expect(useEditorStore.getState().cloudVersion).toBe(2);
  });

  it('offers safe draft recovery when both a local draft and existing cloud drafts exist', async () => {
    window.localStorage.setItem(
      EDITOR_DRAFT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: '2026-12-08T09:00:00.000Z',
        cloudLetterId: null,
        snapshot: {
          title: 'Local Unsaved Poem',
          templateId: 'birthday',
          recipientName: 'Sam',
          closingSignature: 'Love',
          envelopeConfig: { envelopeColor: '#FFF9E8', waxSealColor: '#FF3EA5', waxSealType: 'flower' },
          environmentalEffect: 'both',
          musicUrl: null,
          pages: [
            {
              id: 'page-1',
              letterId: 'local-draft',
              orderIndex: 0,
              layoutType: 'centered',
              backgroundConfig: { color: '#FFF9E8', texture: 'paper-dots', botanicalTrim: true },
              elements: [
                {
                  id: 'el-1',
                  pageId: 'page-1',
                  type: 'text',
                  content: { text: 'Preserved local lines.' },
                  styleConfig: { fontFamily: 'body', fontSize: 'md', italic: false },
                  orderIndex: 0,
                },
              ],
            },
          ],
          activePageId: 'page-1',
          selectedElementId: 'el-1',
        },
      })
    );

    const existingCloudSummary: CloudLetterSummary = {
      id: '22222222-2222-4222-8222-222222222222',
      ownerId: 'user-1',
      title: 'Existing Cloud Note',
      recipientName: 'Elena',
      templateType: 'apology',
      status: 'draft',
      version: 3,
      lastAutoSavedAt: '2026-12-08T08:00:00.000Z',
      createdAt: '2026-12-08T08:00:00.000Z',
      updatedAt: '2026-12-08T08:00:00.000Z',
    };

    vi.spyOn(lettersApi, 'list').mockResolvedValue([existingCloudSummary]);
    const createSpy = vi.spyOn(lettersApi, 'create').mockResolvedValue(
      makeCloudLetter({
        id: '33333333-3333-4333-8333-333333333333',
        title: 'Local Unsaved Poem',
      })
    );
    const updateSpy = vi.spyOn(lettersApi, 'update');

    renderWithAppProviders(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>,
      ['/create']
    );

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /Draft recovery options/i })).toBeInTheDocument();
    });

    // Must never silently overwrite existing cloud letters
    expect(updateSpy).not.toHaveBeenCalled();
    expect(createSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Save Local Draft to Cloud/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
    });
    expect(createSpy.mock.calls[0][0].title).toBe('Local Unsaved Poem');
  });

  it('surfaces HTTP 409 conflict banner and allows loading latest cloud version', async () => {
    const serverV1 = makeCloudLetter({ version: 1, title: 'V1' });
    const serverV2 = makeCloudLetter({ version: 2, title: 'Edited Elsewhere V2' });

    const getSpy = vi.spyOn(lettersApi, 'get').mockResolvedValueOnce(serverV1).mockResolvedValueOnce(serverV2);
    vi.spyOn(lettersApi, 'update').mockRejectedValueOnce(
      new ApiRequestError(409, 'CONFLICT', 'Conflict detected', {
        currentVersion: 2,
        latestLetter: serverV2,
      })
    );

    renderWithAppProviders(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>,
      [`/create?letterId=${serverV1.id}`]
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Letter title/i)).toHaveValue('V1');
    });

    fireEvent.change(screen.getByLabelText(/Letter title/i), {
      target: { value: 'Conflicting Edit' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Save Now/i }));

    await waitFor(() => {
      expect(document.getElementById('save-status')).toHaveTextContent('Save conflict');
    });
    expect(screen.getByText(/Cloud Save Conflict Detected/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Load Cloud Version/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Letter title/i)).toHaveValue('Edited Elsewhere V2');
    });
    expect(getSpy).toHaveBeenCalledTimes(2);
  });

  it('loads My Letters dashboard, handles empty/error/retry states, and deletes with confirmation', async () => {
    const sampleLetter: CloudLetterSummary = {
      id: '44444444-4444-4444-8444-444444444444',
      ownerId: 'user-1',
      title: 'Birthday Keepsake',
      recipientName: 'Maya',
      templateType: 'birthday',
      status: 'draft',
      version: 1,
      lastAutoSavedAt: '2026-12-08T10:00:00.000Z',
      createdAt: '2026-12-08T10:00:00.000Z',
      updatedAt: '2026-12-08T10:00:00.000Z',
    };

    const listSpy = vi
      .spyOn(lettersApi, 'list')
      .mockRejectedValueOnce(new ApiRequestError(503, 'SERVICE_UNAVAILABLE', 'Temporary outage'))
      .mockResolvedValueOnce([sampleLetter]);
    const removeSpy = vi
      .spyOn(lettersApi, 'remove')
      .mockResolvedValue({ deletedId: sampleLetter.id });

    renderWithAppProviders(
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>,
      ['/dashboard']
    );

    // Loading skeleton appears first, then error + Retry button
    await waitFor(() => {
      expect(screen.getByText(/Unable to load your saved keepsakes/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(screen.getByText('Birthday Keepsake')).toBeInTheDocument();
    });
    expect(listSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByText('For Maya')).toBeInTheDocument();
    expect(screen.getByText('DRAFT')).toBeInTheDocument();

    // Open 3-dot action menu and verify menu options
    fireEvent.click(screen.getByRole('button', { name: /Actions for Birthday Keepsake/i }));
    expect(screen.getByRole('menuitem', { name: /Open & Edit/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Duplicate/i })).toBeInTheDocument();

    // Delete with confirmation modal
    fireEvent.click(screen.getByRole('menuitem', { name: /Delete/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(removeSpy).toHaveBeenCalledWith(sampleLetter.id);
    });

    await waitFor(() => {
      expect(screen.getByText(/Your story starts with a letter\./i)).toBeInTheDocument();
    });
  });

  it('filters by status, searches real letters, toggles grid/list view, duplicates, and opens envelope preview', async () => {
    const draftSummary: CloudLetterSummary = {
      id: '55555555-5555-4555-8555-555555555555',
      ownerId: 'user-1',
      title: 'Midnight Apology',
      recipientName: 'Sora',
      templateType: 'apology',
      status: 'draft',
      version: 1,
      lastAutoSavedAt: '2026-12-08T10:00:00.000Z',
      createdAt: '2026-12-08T10:00:00.000Z',
      updatedAt: '2026-12-08T10:00:00.000Z',
    };

    const publishedSummary: CloudLetterSummary = {
      id: '66666666-6666-4666-8666-666666666666',
      ownerId: 'user-1',
      title: 'Golden Anniversary',
      recipientName: 'Julian',
      templateType: 'birthday',
      status: 'published',
      version: 2,
      lastAutoSavedAt: '2026-12-08T11:00:00.000Z',
      createdAt: '2026-12-08T11:00:00.000Z',
      updatedAt: '2026-12-08T11:00:00.000Z',
    };

    const fullPublishedLetter = makeCloudLetter({
      id: publishedSummary.id,
      title: 'Golden Anniversary',
      recipientName: 'Julian',
      templateType: 'birthday',
      status: 'published',
      version: 2,
      content: {
        pages: [
          {
            id: 'page-1',
            letterId: publishedSummary.id,
            orderIndex: 0,
            layoutType: 'centered',
            backgroundConfig: { color: '#FFF9E8', texture: 'paper-dots', botanicalTrim: true },
            elements: [
              {
                id: 'el-1',
                pageId: 'page-1',
                type: 'text',
                content: { text: 'Thank you for ten luminous years together.' },
                styleConfig: { fontFamily: 'body', fontSize: 'md', italic: false },
                orderIndex: 0,
              },
            ],
          },
        ],
        closingSignature: 'Forever yours, Elena',
      },
    });

    const duplicatedLetter = makeCloudLetter({
      id: '77777777-7777-4777-8777-777777777777',
      title: 'Golden Anniversary (Copy)',
      recipientName: 'Julian',
      templateType: 'birthday',
      status: 'draft',
      version: 1,
    });

    vi.spyOn(lettersApi, 'list').mockResolvedValue([draftSummary, publishedSummary]);
    const getSpy = vi.spyOn(lettersApi, 'get').mockResolvedValue(fullPublishedLetter);
    const createSpy = vi.spyOn(lettersApi, 'create').mockResolvedValue(duplicatedLetter);

    renderWithAppProviders(
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>,
      ['/dashboard']
    );

    await waitFor(() => {
      expect(screen.getByText('Midnight Apology')).toBeInTheDocument();
      expect(screen.getByText('Golden Anniversary')).toBeInTheDocument();
    });

    // Filter by Published
    fireEvent.click(screen.getByRole('button', { name: /^Published\b/i }));
    await waitFor(() => {
      expect(screen.queryByText('Midnight Apology')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Golden Anniversary')).toBeInTheDocument();

    // Filter back to All Letters & search by recipient
    fireEvent.click(screen.getByRole('button', { name: /All Letters/i }));
    fireEvent.change(screen.getByRole('searchbox', { name: /Search your letters/i }), {
      target: { value: 'Sora' },
    });
    await waitFor(() => {
      expect(screen.getByText('Midnight Apology')).toBeInTheDocument();
      expect(screen.queryByText('Golden Anniversary')).not.toBeInTheDocument();
    });

    // Clear search and toggle to List view
    fireEvent.change(screen.getByRole('searchbox', { name: /Search your letters/i }), {
      target: { value: '' },
    });
    await waitFor(() => {
      expect(screen.getByText('Golden Anniversary')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /List view/i }));
    expect(screen.getByRole('button', { name: /List view/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Duplicate Golden Anniversary via 3-dot menu
    fireEvent.click(screen.getByRole('button', { name: /Actions for Golden Anniversary/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Duplicate/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Golden Anniversary (Copy)',
          recipientName: 'Julian',
        })
      );
    });
    expect(screen.getByText(/Duplicated "Golden Anniversary \(Copy\)"/i)).toBeInTheDocument();

    // Open interactive EnvelopeModal preview and unseal to read letter content
    fireEvent.click(screen.getByRole('button', { name: /Actions for Golden Anniversary$/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Preview/i }));

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledWith(publishedSummary.id);
      expect(screen.getByRole('dialog', { name: /Seal Your Letter/i })).toBeInTheDocument();
    });

    // Celebration burst must not trigger before sealing
    expect(screen.queryByTestId('seal-celebration-burst')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Julian/i }));

    await waitFor(
      () => {
        expect(
          screen.getByText(/Thank you for ten luminous years together\./i)
        ).toBeInTheDocument();
      },
      { timeout: 6500 }
    );
    expect(screen.queryByTestId('seal-celebration-burst')).not.toBeInTheDocument();

    // Seal the letter -> folds, slides in, closes flap, stamps seal, then triggers celebration burst
    fireEvent.click(screen.getByRole('button', { name: /Seal the Letter/i }));

    await waitFor(
      () => {
        expect(screen.getByTestId('seal-celebration-burst')).toBeInTheDocument();
        expect(screen.getByText(/Sealed with love/i)).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    // Replay Envelope restarts opening cleanly
    fireEvent.click(screen.getByRole('button', { name: /Replay envelope animation/i }));
    await waitFor(
      () => {
        expect(
          screen.getByText(/Thank you for ten luminous years together\./i)
        ).toBeInTheDocument();
      },
      { timeout: 6500 }
    );
  }, 18000);

  it('respects prefers-reduced-motion when opening a letter preview on My Letters', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      const summary: CloudLetterSummary = {
        id: '88888888-8888-4888-8888-888888888888',
        ownerId: 'user-1',
        title: 'Quiet Note',
        recipientName: 'Iris',
        templateType: 'apology',
        status: 'draft',
        version: 1,
        lastAutoSavedAt: '2026-12-08T10:00:00.000Z',
        createdAt: '2026-12-08T10:00:00.000Z',
        updatedAt: '2026-12-08T10:00:00.000Z',
      };
      vi.spyOn(lettersApi, 'list').mockResolvedValue([summary]);
      vi.spyOn(lettersApi, 'get').mockResolvedValue(
        makeCloudLetter({
          id: summary.id,
          title: summary.title,
          recipientName: summary.recipientName,
          templateType: 'apology',
          content: {
            pages: [
              {
                id: 'p1',
                letterId: summary.id,
                orderIndex: 0,
                layoutType: 'centered',
                backgroundConfig: { color: '#FFF9E8', texture: 'paper-dots', botanicalTrim: true },
                elements: [
                  {
                    id: 'el-q1',
                    pageId: 'p1',
                    type: 'text',
                    content: { text: 'Calm and steady note.' },
                    styleConfig: { fontFamily: 'body', fontSize: 'md', italic: false },
                    orderIndex: 0,
                  },
                ],
              },
            ],
            closingSignature: 'Warmly',
          },
        })
      );

      renderWithAppProviders(
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>,
        ['/dashboard']
      );

      await waitFor(() => {
        expect(screen.getByText('Quiet Note')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('button', { name: /Actions for Quiet Note/i }));
      fireEvent.click(screen.getByRole('menuitem', { name: /Preview/i }));

      await waitFor(() => {
        expect(screen.getByRole('dialog', { name: /Seal Your Letter/i })).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Iris/i }));

      await waitFor(() => {
        expect(screen.getByText(/Calm and steady note\./i)).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('button', { name: /Seal the Letter/i }));

      await waitFor(() => {
        expect(screen.getByTestId('seal-celebration-burst')).toBeInTheDocument();
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('retries transient network errors during autosave and guards newer edits while a save is in flight', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });

    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);

    let resolveInFlight: ((val: CloudLetter) => void) | null = null;
    const createSpy = vi
      .spyOn(lettersApi, 'create')
      .mockRejectedValueOnce(new ApiRequestError(0, 'NETWORK_ERROR', 'Offline'))
      .mockImplementationOnce(
        () =>
          new Promise<CloudLetter>((resolve) => {
            resolveInFlight = resolve;
          })
      );

    const updateSpy = vi
      .spyOn(lettersApi, 'update')
      .mockResolvedValueOnce(makeCloudLetter({ title: 'Typed While Saving', version: 2 }));

    renderWithAppProviders(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>,
      ['/create']
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText(/Letter title/i), {
      target: { value: 'Initial Title' },
    });

    // Trigger debounce -> first create rejects with NETWORK_ERROR -> schedules retry at 1000ms
    await act(async () => {
      vi.advanceTimersByTime(1450);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(1);

    // Advance retry delay -> second create is now in-flight
    await act(async () => {
      vi.advanceTimersByTime(1050);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(2);
    expect(document.getElementById('save-status')).toHaveTextContent('Saving...');

    // User types a newer title while create #2 is still in flight
    fireEvent.change(screen.getByLabelText(/Letter title/i), {
      target: { value: 'Typed While Saving' },
    });

    // Resolve older in-flight create -> must keep dirty and trigger follow-up update with newer text
    await act(async () => {
      resolveInFlight?.(makeCloudLetter({ title: 'Initial Title', version: 1 }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy).toHaveBeenCalledWith(
      '11111111-1111-4111-8111-111111111111',
      expect.objectContaining({
        title: 'Typed While Saving',
        expectedVersion: 1,
      })
    );
    expect(document.getElementById('save-status')).toHaveTextContent(/Saved/i);
  });
});
