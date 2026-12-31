import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CloudLetter } from '@letters/shared';
import { ApiRequestError, lettersApi } from '../lib/api';
import { clampStickerBounds } from '../components/editor/elementsCatalog';
import CreatePage from '../pages/Create';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../stores/editor';

function makeCloudLetter(overrides: Partial<CloudLetter> = {}): CloudLetter {
  return {
    id: '99999999-9999-4999-8999-999999999999',
    ownerId: 'user-1',
    title: 'Stability Test Letter',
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
      closingSignature: 'Warmly',
      activePageId: 'page-1',
      selectedElementId: 'el-1',
      pages: [
        {
          id: 'page-1',
          letterId: '99999999-9999-4999-8999-999999999999',
          orderIndex: 0,
          layoutType: 'centered',
          backgroundConfig: { color: '#FFF6D0', texture: 'paper-dots', botanicalTrim: true },
          elements: [
            {
              id: 'el-1',
              pageId: 'page-1',
              type: 'text',
              content: { text: '' },
              styleConfig: {
                fontFamily: 'body',
                fontSize: 'md',
                textAlign: 'left',
                color: '#3C3325',
                italic: false,
              },
              orderIndex: 0,
            },
          ],
        },
      ],
    },
    version: 1,
    lastAutoSavedAt: '2026-12-10T10:00:00.000Z',
    publishedAt: null,
    shareToken: null,
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
    ...overrides,
  };
}

function renderCreate(initialEntries = ['/create']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const utils = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/create" element={<CreatePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return { ...utils, queryClient };
}

function mockSheetRect(width: number, height: number) {
  const sheet = document.getElementById('letter-sheet')!;
  return vi.spyOn(sheet, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

describe('Editor Stability & Data Integrity Audit Suite', () => {
  const OriginalPointerEvent = window.PointerEvent;

  beforeEach(() => {
    window.innerWidth = 1024;
    window.innerHeight = 768;
    if (!window.PointerEvent) {
      class MockPointerEvent extends MouseEvent {
        readonly pointerId: number;
        readonly pointerType: string;
        constructor(type: string, params: PointerEventInit = {}) {
          super(type, params);
          this.pointerId = params.pointerId ?? 0;
          this.pointerType = params.pointerType ?? 'mouse';
        }
      }
      window.PointerEvent = MockPointerEvent as unknown as typeof PointerEvent;
    }
    window.localStorage.clear();
    window.sessionStorage.clear();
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
    window.PointerEvent = OriginalPointerEvent;
    vi.useRealTimers();
    vi.restoreAllMocks();
    cleanup();
  });

  it('1 & 2. supports continuous and rapid typing without character duplication, reversion, or DOM remounting', () => {
    renderCreate();

    const bodyInput = document.getElementById('input-body') as HTMLTextAreaElement;
    const titleInput = document.getElementById('input-title') as HTMLInputElement;
    const phrase = 'I like to play.';
    let accumulated = '';

    for (const ch of phrase) {
      accumulated += ch;
      fireEvent.change(bodyInput, { target: { value: accumulated } });
      expect(bodyInput.value).toBe(accumulated);
      expect(document.getElementById('preview-body')?.textContent).toBe(accumulated);
    }

    // Input node reference remains identical (never unmounted/remounted during rapid typing)
    expect(document.getElementById('input-body')).toBe(bodyInput);
    expect(bodyInput.value).toBe('I like to play.');

    // Rapid title updates never duplicate or revert
    const titleWords = ['Birthday', 'Birthday Wishes', 'Birthday Wishes for Maya'];
    titleWords.forEach((val) => {
      fireEvent.change(titleInput, { target: { value: val } });
      expect(titleInput.value).toBe(val);
    });
    expect(document.getElementById('preview-title')).toHaveTextContent('Birthday Wishes for Maya');
  });

  it('3. preserves newer edits during rapid typing while cloud autosave is active and never clobbers via query cache updates', async () => {
    useAuthStore.setState({
      user: { id: 'user-1', email: 'maya@example.com', fullName: 'Maya', avatarUrl: null },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });

    const initialServer = makeCloudLetter({
      version: 1,
      updatedAt: '2099-01-01T00:00:00.000Z', // Server clock ahead of client clock
    });

    let resolveUpdate1: ((val: CloudLetter) => void) | null = null;
    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    vi.spyOn(lettersApi, 'get').mockResolvedValue(initialServer);
    const updateSpy = vi
      .spyOn(lettersApi, 'update')
      .mockImplementationOnce(
        () =>
          new Promise<CloudLetter>((resolve) => {
            resolveUpdate1 = resolve;
          })
      )
      .mockImplementation(async (_id, input) =>
        makeCloudLetter({
          version: (input.expectedVersion ?? 1) + 1,
          title: input.title ?? 'Stability Test Letter',
          updatedAt: '2099-01-01T00:00:05.000Z',
          content: {
            closingSignature: input.content?.closingSignature ?? 'Warmly',
            activePageId: input.content?.activePageId ?? 'page-1',
            selectedElementId: input.content?.selectedElementId ?? 'el-1',
            pages: input.content?.pages ?? initialServer.content.pages,
          },
        })
      );

    renderCreate([`/create?letterId=${initialServer.id}`]);

    // Wait for initial cloud letter hydration under real timers
    await vi.waitFor(() => {
      expect(useEditorStore.getState().cloudLetterId).toBe(initialServer.id);
    });

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });

    const bodyInput = document.getElementById('input-body') as HTMLTextAreaElement;

    // User types first chunk and triggers autosave #1
    fireEvent.change(bodyInput, { target: { value: 'I like to' } });
    await act(async () => {
      vi.advanceTimersByTime(1450);
      await Promise.resolve();
    });
    expect(updateSpy).toHaveBeenCalledTimes(1);

    // While update #1 is still in flight, user keeps typing continuously
    fireEvent.change(bodyInput, { target: { value: 'I like to play' } });
    fireEvent.change(bodyInput, { target: { value: 'I like to play.' } });
    expect(bodyInput.value).toBe('I like to play.');

    // Even when update #1 resolves with older text "I like to" AND server clock is ahead,
    // CreatePage MUST NOT hydrate/revert the editor back to "I like to"
    await act(async () => {
      resolveUpdate1?.(
        makeCloudLetter({
          version: 2,
          updatedAt: '2099-01-01T00:00:03.000Z',
          content: {
            ...initialServer.content,
            pages: [
              {
                ...initialServer.content.pages[0],
                elements: [
                  {
                    ...initialServer.content.pages[0].elements[0],
                    content: { text: 'I like to' },
                  },
                ],
              },
            ],
          },
        })
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    // Latest text must remain intact without flickering back to "I like to"
    expect(bodyInput.value).toBe('I like to play.');
    expect(document.getElementById('preview-body')).toHaveTextContent('I like to play.');

    // Queued follow-up save persists the latest full sentence
    expect(updateSpy).toHaveBeenCalledTimes(2);
    expect(updateSpy.mock.calls[1][1].content?.pages?.[0].elements[0].content.text).toBe(
      'I like to play.'
    );
  });

  it('4. ignores delayed/out-of-order save responses after draft reset and preserves newer state on saveNow', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    useAuthStore.setState({
      user: { id: 'user-1', email: 'maya@example.com', fullName: 'Maya', avatarUrl: null },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });

    let resolveCreate: ((val: CloudLetter) => void) | null = null;
    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    vi.spyOn(lettersApi, 'create').mockImplementationOnce(
      () =>
        new Promise<CloudLetter>((resolve) => {
          resolveCreate = resolve;
        })
    );

    renderCreate();
    await act(async () => {
      await Promise.resolve();
    });

    const bodyInput = document.getElementById('input-body') as HTMLTextAreaElement;
    fireEvent.change(bodyInput, { target: { value: 'Old draft text' } });

    await act(async () => {
      vi.advanceTimersByTime(1450);
      await Promise.resolve();
    });

    // User resets to a brand-new draft while old create request is still in flight
    act(() => {
      useEditorStore.getState().resetDraft('apology');
      useEditorStore.getState().updatePrimaryMessage('Brand new apology');
    });

    // Delayed response from old draft resolves -> must NOT attach old cloudLetterId or overwrite new draft
    await act(async () => {
      resolveCreate?.(
        makeCloudLetter({
          id: 'old-stale-id',
          title: 'Old Stale Letter',
          version: 1,
        })
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    const state = useEditorStore.getState();
    expect(state.cloudLetterId).toBeNull();
    expect(state.templateId).toBe('apology');
    expect(state.pages[0].elements[0].content.text).toBe('Brand new apology');
  });

  it('5. edits multiple text elements independently without overwriting one another', () => {
    useEditorStore.getState().updatePrimaryMessage('First paragraph');
    useEditorStore.getState().addTextElement('Second paragraph');

    const page = useEditorStore.getState().pages[0];
    const firstEl = page.elements.find((e) => e.content.text === 'First paragraph')!;
    const secondEl = page.elements.find((e) => e.content.text === 'Second paragraph')!;

    expect(firstEl.id).not.toBe(secondEl.id);

    useEditorStore.getState().updateElementContent(firstEl.id, { text: 'First edited' });
    useEditorStore.getState().selectElement(secondEl.id);
    useEditorStore.getState().updateElementContent(secondEl.id, { text: 'Second edited' });

    const updatedPage = useEditorStore.getState().pages[0];
    expect(updatedPage.elements.find((e) => e.id === firstEl.id)?.content.text).toBe(
      'First edited'
    );
    expect(updatedPage.elements.find((e) => e.id === secondEl.id)?.content.text).toBe(
      'Second edited'
    );
  });

  it('6 & 7. drags decorative elements horizontally/vertically, handles multiple elements independently, and ignores foreign pointerIds', () => {
    renderCreate();
    // Use non-reference tall sheet aspect ratio (500 x 1000) to verify live drag matches committed bounds
    mockSheetRect(500, 1000);

    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Rose Bouquet With Bow to letter/i }));
    const roseId = useEditorStore.getState().selectedElementId!;

    fireEvent.click(screen.getByRole('button', { name: /Add Rose Wax Seal to letter/i }));
    const sealId = useEditorStore.getState().selectedElementId!;

    const roseBefore = useEditorStore.getState().pages[0].elements.find((e) => e.id === roseId)!;
    const sealBefore = useEditorStore.getState().pages[0].elements.find((e) => e.id === sealId)!;

    const roseNode = document.querySelector(`[data-sticker-id="${roseId}"]`) as HTMLElement;

    // Drag rose right (+100px = +20% of 500px) and down (+150px = +15% of 1000px) with pointerId 1
    fireEvent.pointerDown(roseNode, { clientX: 100, clientY: 200, pointerId: 1 });
    // Foreign pointerId 99 move/up must be ignored
    fireEvent.pointerMove(window, { clientX: 400, clientY: 500, pointerId: 99 });
    fireEvent.pointerUp(window, { clientX: 400, clientY: 500, pointerId: 99 });
    // Actual pointerId 1 move and release
    fireEvent.pointerMove(window, { clientX: 200, clientY: 350, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: 200, clientY: 350, pointerId: 1 });

    const roseAfter = useEditorStore.getState().pages[0].elements.find((e) => e.id === roseId)!;
    expect(roseAfter.styleConfig.x).toBeCloseTo(roseBefore.styleConfig.x! + 20, 1);
    expect(roseAfter.styleConfig.y).toBeCloseTo(roseBefore.styleConfig.y! + 15, 1);
    // Seal must remain untouched
    const sealUntouched = useEditorStore.getState().pages[0].elements.find((e) => e.id === sealId)!;
    expect(sealUntouched.styleConfig.x).toBe(sealBefore.styleConfig.x);
    expect(sealUntouched.styleConfig.y).toBe(sealBefore.styleConfig.y);

    // Drag seal left (-50px = -10%) and up (-100px = -10%) with pointerId 2
    const sealNode = document.querySelector(`[data-sticker-id="${sealId}"]`) as HTMLElement;
    fireEvent.pointerDown(sealNode, { clientX: 300, clientY: 400, pointerId: 2 });
    fireEvent.pointerMove(window, { clientX: 250, clientY: 300, pointerId: 2 });
    fireEvent.pointerUp(window, { clientX: 250, clientY: 300, pointerId: 2 });

    const sealAfter = useEditorStore.getState().pages[0].elements.find((e) => e.id === sealId)!;
    expect(sealAfter.styleConfig.x).toBeCloseTo(sealBefore.styleConfig.x! - 10, 1);
    expect(sealAfter.styleConfig.y).toBeCloseTo(sealBefore.styleConfig.y! - 10, 1);
    // Rose remains at its committed position
    const roseStillThere = useEditorStore.getState().pages[0].elements.find((e) => e.id === roseId)!;
    expect(roseStillThere.styleConfig.x).toBe(roseAfter.styleConfig.x);
    expect(roseStillThere.styleConfig.y).toBe(roseAfter.styleConfig.y);
  });

  it('8, 9, 10 & 11. preserves element positions across viewport resize, preview mode, page switching, add/delete, and save/reopen', () => {
    const { unmount } = renderCreate();
    const rectSpy = mockSheetRect(680, 760);

    // Add text on Page 1 + add two decorative elements
    fireEvent.change(document.getElementById('input-body')!, {
      target: { value: 'Page one heartfelt note.' },
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Blush Butterfly to letter/i }));
    const butterflyId = useEditorStore.getState().selectedElementId!;

    fireEvent.click(screen.getByRole('button', { name: /Add Rose Wax Seal to letter/i }));
    const waxId = useEditorStore.getState().selectedElementId!;

    // Drag butterfly to right side
    const butterflyNode = document.querySelector(`[data-sticker-id="${butterflyId}"]`) as HTMLElement;
    fireEvent.pointerDown(butterflyNode, { clientX: 200, clientY: 200, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: 336, clientY: 276, pointerId: 1 }); // +20% x, +10% y
    fireEvent.pointerUp(window, { clientX: 336, clientY: 276, pointerId: 1 });

    const committedButterfly = useEditorStore
      .getState()
      .pages[0].elements.find((e) => e.id === butterflyId)!;

    // Delete wax seal and confirm butterfly stays intact
    const waxNode = document.querySelector(`[data-sticker-id="${waxId}"]`) as HTMLElement;
    fireEvent.pointerDown(waxNode, { clientX: 100, clientY: 100, pointerId: 2 });
    fireEvent.pointerUp(window, { clientX: 100, clientY: 100, pointerId: 2 });
    fireEvent.click(screen.getByRole('button', { name: /Delete element/i }));
    expect(
      useEditorStore.getState().pages[0].elements.find((e) => e.id === waxId)
    ).toBeUndefined();

    // Simulate viewport resize to compact mobile dimensions (360 x 620)
    rectSpy.mockReturnValue({
      left: 0,
      top: 0,
      width: 360,
      height: 620,
      right: 360,
      bottom: 620,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    act(() => {
      window.innerWidth = 360;
      window.innerHeight = 640;
      window.dispatchEvent(new Event('resize'));
    });

    const butterflyDomAfterResize = document.querySelector(
      `[data-sticker-id="${butterflyId}"]`
    ) as HTMLElement;
    expect(butterflyDomAfterResize.style.left).toBe(`${committedButterfly.styleConfig.x}%`);
    expect(butterflyDomAfterResize.style.top).toBe(`${committedButterfly.styleConfig.y}%`);

    // The message field edits the whole letter; measured reflow assigns its continuation to Page 2.
    fireEvent.click(document.getElementById('btn-add-page')!);
    fireEvent.click(document.getElementById('btn-confirm-new-page')!);
    fireEvent.change(document.getElementById('input-body')!, {
      target: { value: 'Page one heartfelt note.\n\nPage two memory.' },
    });
    act(() => {
      useEditorStore.getState().reflowPrimaryMessage([
        'Page one heartfelt note.\n\n',
        'Page two memory.',
      ]);
    });
    expect(document.getElementById('preview-body')).toHaveTextContent('Page two memory.');
    fireEvent.click(document.getElementById('btn-prev-page')!);
    expect((document.getElementById('input-body') as HTMLTextAreaElement).value).toBe(
      'Page one heartfelt note.\n\nPage two memory.'
    );
    expect(document.querySelector(`[data-sticker-id="${butterflyId}"]`)).toBeInTheDocument();

    // Switch to Preview mode -> reflects exact text and sticker coordinates
    fireEvent.click(document.getElementById('btn-preview-letter')!);
    const previewModal = document.getElementById('letter-full-preview-modal')!;
    expect(previewModal).toHaveTextContent('Page one heartfelt note.');
    const previewButterfly = previewModal.querySelector(
      `[data-sticker-id="${butterflyId}"]`
    ) as HTMLElement;
    expect(previewButterfly.style.left).toBe(`${committedButterfly.styleConfig.x}%`);
    expect(previewButterfly.style.top).toBe(`${committedButterfly.styleConfig.y}%`);
    fireEvent.click(screen.getByRole('button', { name: /Close letter preview/i }));

    // Save draft and reopen -> restores exact content & coordinates
    fireEvent.click(document.getElementById('btn-save-draft')!);
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toBeTruthy();

    unmount();
    useEditorStore.getState().resetDraft('birthday');
    renderCreate();

    expect((document.getElementById('input-body') as HTMLTextAreaElement).value).toBe(
      'Page one heartfelt note.\n\nPage two memory.'
    );
    const reopenedButterfly = useEditorStore
      .getState()
      .pages[0].elements.find((e) => e.id === butterflyId)!;
    expect(reopenedButterfly.styleConfig.x).toBe(committedButterfly.styleConfig.x);
    expect(reopenedButterfly.styleConfig.y).toBe(committedButterfly.styleConfig.y);
  });

  it('12. passes live containerAspectWH consistently to toolbar rotate, duplicate, and reset position', () => {
    renderCreate();
    // Tall non-reference sheet aspect ratio: 400 x 1000 => containerAspectWH = 0.4
    mockSheetRect(400, 1000);

    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Rose Wax Seal to letter/i }));
    const sealId = useEditorStore.getState().selectedElementId!;

    // Drag to extreme bottom edge valid for 0.4 aspect ratio (height ~ 15 * (286/291) * 0.4 = 5.9%; maxY ~ 98.5%)
    const sealNode = document.querySelector(`[data-sticker-id="${sealId}"]`) as HTMLElement;
    fireEvent.pointerDown(sealNode, { clientX: 200, clientY: 200, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: 200, clientY: 950, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: 200, clientY: 950, pointerId: 1 });

    const dragged = useEditorStore.getState().pages[0].elements.find((e) => e.id === sealId)!;
    const draggedY = dragged.styleConfig.y!;
    expect(draggedY).toBeGreaterThan(95);

    // Toolbar Rotate +15° MUST NOT snap y back to REFERENCE_SHEET_ASPECT bounds
    fireEvent.click(screen.getByRole('button', { name: /Rotate element 15 degrees/i }));
    const rotated = useEditorStore.getState().pages[0].elements.find((e) => e.id === sealId)!;
    expect(rotated.styleConfig.rotation).toBe(15);
    expect(rotated.styleConfig.y).toBe(draggedY);
    expect(rotated.styleConfig.height).toBe(dragged.styleConfig.height);

    // Toolbar Duplicate uses containerAspectWH = 0.4
    fireEvent.click(screen.getByRole('button', { name: /Duplicate element/i }));
    const dupId = useEditorStore.getState().selectedElementId!;
    const dupEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === dupId)!;
    const expectedDup = clampStickerBounds({
      x: rotated.styleConfig.x! + 4,
      y: rotated.styleConfig.y! + 4,
      width: rotated.styleConfig.width!,
      aspectRatioHW: 286 / 291,
      containerAspectWH: 0.4,
    });
    expect(dupEl.styleConfig.y).toBe(expectedDup.y);
    expect(dupEl.styleConfig.height).toBe(expectedDup.height);

    // Toolbar Reset Position uses containerAspectWH = 0.4
    fireEvent.click(screen.getByRole('button', { name: /Reset position/i }));
    const resetEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === dupId)!;
    const expectedReset = clampStickerBounds({
      x: 50 - dupEl.styleConfig.width! / 2,
      y: 42,
      width: dupEl.styleConfig.width!,
      aspectRatioHW: 286 / 291,
      containerAspectWH: 0.4,
    });
    expect(resetEl.styleConfig.height).toBe(expectedReset.height);
    expect(resetEl.styleConfig.y).toBe(expectedReset.y);
  });

  it('13. restores textarea focus and caret/selection after Bold, Underline, Bullet List, and Quote actions', async () => {
    renderCreate();

    const continueLocallyBtn = screen.queryByRole('button', {
      name: 'Continue Without Signing In',
    });
    if (continueLocallyBtn) {
      fireEvent.click(continueLocallyBtn);
    }

    const bodyInput = document.getElementById('input-body') as HTMLTextAreaElement;
    fireEvent.change(bodyInput, { target: { value: 'Hello world' } });
    bodyInput.focus();
    bodyInput.setSelectionRange(6, 11); // "world"

    // Bold wraps selection and restores focus + selection around "world"
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(bodyInput.value).toBe('Hello **world**');
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(bodyInput);
      expect(bodyInput.selectionStart).toBe(8);
      expect(bodyInput.selectionEnd).toBe(13);
    });

    // Underline wraps selection and restores focus + selection
    fireEvent.click(screen.getByRole('button', { name: 'Underline' }));
    expect(bodyInput.value).toBe('Hello **__world__**');
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(bodyInput);
      expect(bodyInput.selectionStart).toBe(10);
      expect(bodyInput.selectionEnd).toBe(15);
    });

    // Bullet List toggles prefix on current line and shifts caret consistently
    fireEvent.change(bodyInput, { target: { value: 'First line\nSecond line' } });
    bodyInput.setSelectionRange(14, 14); // inside "Second line"
    fireEvent.click(screen.getByRole('button', { name: 'Bullet list' }));
    expect(bodyInput.value).toBe('First line\n- Second line');
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(bodyInput);
      expect(bodyInput.selectionStart).toBe(16);
      expect(bodyInput.selectionEnd).toBe(16);
    });

    // Toggling Bullet List off removes prefix and shifts caret back
    fireEvent.click(screen.getByRole('button', { name: 'Bullet list' }));
    expect(bodyInput.value).toBe('First line\nSecond line');
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(bodyInput);
      expect(bodyInput.selectionStart).toBe(14);
      expect(bodyInput.selectionEnd).toBe(14);
    });

    // Quote adds "> " prefix and restores focus + shifted caret
    fireEvent.click(screen.getByRole('button', { name: 'Quote' }));
    expect(bodyInput.value).toBe('First line\n> Second line');
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(bodyInput);
      expect(bodyInput.selectionStart).toBe(16);
      expect(bodyInput.selectionEnd).toBe(16);
    });
  });

  it('14. preserves exponential retry backoff when newer edits arrive during retryable 5xx failures', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    useAuthStore.setState({
      user: { id: 'user-1', email: 'maya@example.com', fullName: 'Maya', avatarUrl: null },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });

    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    const createSpy = vi
      .spyOn(lettersApi, 'create')
      .mockRejectedValueOnce(new ApiRequestError(503, 'UNAVAILABLE', 'Server busy 1'))
      .mockRejectedValueOnce(new ApiRequestError(503, 'UNAVAILABLE', 'Server busy 2'))
      .mockImplementationOnce(async (input) =>
        makeCloudLetter({
          title: input.title,
          version: 1,
        })
      );

    renderCreate();
    await act(async () => {
      await Promise.resolve();
    });

    const titleInput = document.getElementById('input-title') as HTMLInputElement;
    fireEvent.change(titleInput, { target: { value: 'Draft v1' } });

    // Trigger initial autosave -> fails with 503, schedules retry #1 at 1000ms
    await act(async () => {
      vi.advanceTimersByTime(1450);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(1);

    // User types while retry #1 backoff is pending -> must NOT bypass 1000ms backoff
    fireEvent.change(titleInput, { target: { value: 'Draft v2' } });
    await act(async () => {
      vi.advanceTimersByTime(600);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(1);

    // Remaining 450ms completes 1000ms backoff -> retry #1 fires with latest edit, fails with 503
    await act(async () => {
      vi.advanceTimersByTime(450);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(2);
    expect(createSpy.mock.calls[1][0].title).toBe('Draft v2');

    // User types again while retry #2 (2500ms) backoff is pending -> must NOT reset to 1000ms or 1400ms
    fireEvent.change(titleInput, { target: { value: 'Draft v3' } });
    await act(async () => {
      vi.advanceTimersByTime(1600);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(2);

    // Remaining 950ms completes 2500ms second backoff -> retry #2 fires and succeeds with Draft v3
    await act(async () => {
      vi.advanceTimersByTime(950);
      await Promise.resolve();
    });
    expect(createSpy).toHaveBeenCalledTimes(3);
    expect(createSpy.mock.calls[2][0].title).toBe('Draft v3');
    expect(useEditorStore.getState().cloudSaveStatus).toBe('saved');
  });

  it('15. reopening the same /create?letterId=<id> while mounted loads latest cloud state unless unsaved edits exist', async () => {
    useAuthStore.setState({
      user: { id: 'user-1', email: 'maya@example.com', fullName: 'Maya', avatarUrl: null },
      session: { access_token: 'valid-token' } as never,
      status: 'authenticated',
      error: null,
      isConfigured: true,
    });

    const letterId = '99999999-9999-4999-8999-999999999999';
    const v1 = makeCloudLetter({ id: letterId, title: 'Server V1', version: 1 });
    const v2 = makeCloudLetter({
      id: letterId,
      title: 'Server V2',
      version: 2,
      updatedAt: '2026-12-10T10:05:00.000Z',
    });
    const v3 = makeCloudLetter({
      id: letterId,
      title: 'Server V3',
      version: 3,
      updatedAt: '2026-12-10T10:10:00.000Z',
    });

    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    const getSpy = vi
      .spyOn(lettersApi, 'get')
      .mockResolvedValueOnce(v1)
      .mockResolvedValueOnce(v2)
      .mockResolvedValueOnce(v3);

    const ReopenHelper = () => {
      const navigate = useNavigate();
      return (
        <button
          type="button"
          data-testid="reopen-same-letter"
          onClick={() => navigate(`/create?letterId=${letterId}`)}
        >
          Reopen Same Letter
        </button>
      );
    };

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[`/create?letterId=${letterId}`]}>
          <Routes>
            <Route
              path="/create"
              element={
                <>
                  <ReopenHelper />
                  <CreatePage />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    const titleInput = document.getElementById('input-title') as HTMLInputElement;
    await vi.waitFor(() => {
      expect(titleInput.value).toBe('Server V1');
    });

    // Reopen same /create?letterId=<id> while CreatePage stays mounted and state is clean -> loads V2
    fireEvent.click(screen.getByTestId('reopen-same-letter'));
    await vi.waitFor(() => {
      expect(getSpy).toHaveBeenCalledTimes(2);
      expect(titleInput.value).toBe('Server V2');
    });

    // Make an active unsaved local edit -> reopening same route must NOT overwrite unsaved edits
    fireEvent.change(titleInput, { target: { value: 'Unsaved Local Title' } });
    expect(useEditorStore.getState().cloudDirty).toBe(true);

    fireEvent.click(screen.getByTestId('reopen-same-letter'));
    await act(async () => {
      await Promise.resolve();
    });
    expect(getSpy).toHaveBeenCalledTimes(2);
    expect(titleInput.value).toBe('Unsaved Local Title');
  });
});
