import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CloudLetter, PublicLetterView } from '@letters/shared';
import CreatePage from '../pages/Create';
import RecipientLetterPage from '../pages/RecipientLetter';
import { lettersApi, publicLettersApi } from '../lib/api';
import { useAuthStore } from '../stores/auth';
import {
  buildCloudLetterInput,
  EDITOR_DRAFT_STORAGE_KEY,
  useEditorStore,
} from '../stores/editor';
import {
  clampStickerBounds,
  DECORATIVE_ELEMENTS_CATALOG,
} from '../components/editor/elementsCatalog';

function renderWithQuery(ui: React.ReactElement, initialEntries = ['/create']) {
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

describe('Drag-and-Drop Decorative Elements Studio', () => {
  const OriginalPointerEvent = window.PointerEvent;

  beforeEach(() => {
    if (!window.PointerEvent) {
      window.PointerEvent = window.MouseEvent as unknown as typeof PointerEvent;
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
    vi.restoreAllMocks();
    cleanup();
  });

  it('displays all 16 transparent PNGs, filters by category and search, and inserts clickable items centered & selected', () => {
    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    expect(screen.getByRole('heading', { name: /Decorate Your Letter/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Add little details that make your letter unforgettable\./i)
    ).toBeInTheDocument();

    // All 16 discovered PNG assets present in gallery
    DECORATIVE_ELEMENTS_CATALOG.forEach((asset) => {
      const btn = screen.getByRole('button', { name: `Add ${asset.name} to letter` });
      expect(btn).toBeInTheDocument();
      const img = btn.querySelector('img')!;
      expect(img).toHaveAttribute('src', asset.assetPath);
    });

    // Category filter: Teddy Bears -> 4 assets
    fireEvent.click(screen.getByRole('button', { name: 'Teddy Bears' }));
    expect(screen.getByRole('button', { name: /Add Teddy Heart Hug to letter/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Add Rose Wax Seal to letter/i })
    ).not.toBeInTheDocument();

    // Switch to Stamps & Seals -> 4 assets
    fireEvent.click(screen.getByRole('button', { name: 'Stamps & Seals' }));
    expect(screen.getByRole('button', { name: /Add Rose Wax Seal to letter/i })).toBeInTheDocument();

    // Search filters across selected/All categories
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    fireEvent.change(screen.getByLabelText(/Search decorative elements/i), {
      target: { value: 'washi' },
    });
    expect(screen.getByRole('button', { name: /Add Rose Washi Tape to letter/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Add Teddy Heart Hug to letter/i })
    ).not.toBeInTheDocument();

    // Click to insert
    fireEvent.click(screen.getByRole('button', { name: /Add Rose Washi Tape to letter/i }));

    const stickers = useEditorStore.getState().pages[0].elements.filter((el) => el.type === 'sticker');
    expect(stickers).toHaveLength(1);
    const placed = stickers[0];
    expect(placed.content.stickerId).toBe('rose-washi-tape');
    expect(placed.content.url).toBe('/assets/elements/decorations/rose-washi-tape.png');
    expect(useEditorStore.getState().selectedElementId).toBe(placed.id);

    // Selection outline, handles & contextual toolbar render on canvas overlay
    const selectionBox = document.querySelector(`[data-selection-box="${placed.id}"]`)!;
    expect(selectionBox).toHaveAttribute('data-sticker-selected', 'true');
    expect(document.querySelector('[data-rotate-handle="true"]')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-resize-handle]').length).toBe(4);
    expect(screen.getByRole('toolbar', { name: /Rose Washi Tape controls/i })).toBeInTheDocument();
  });

  it('supports pointer drag, corner resize, rotation handle, boundary clamping, lock guard, duplicate, layer order, delete, escape, and undo/redo', () => {
    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    const sheet = document.getElementById('letter-sheet')!;
    vi.spyOn(sheet, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 680,
      height: 760,
      right: 680,
      bottom: 760,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Teddy Heart Hug to letter/i }));

    const firstId = useEditorStore.getState().selectedElementId!;
    const stickerNode = document.querySelector(`[data-sticker-id="${firstId}"]`) as HTMLElement;
    const before = useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!;
    const startX = before.styleConfig.x!;
    const startY = before.styleConfig.y!;

    // Drag right by +68px (+10% width) and down by +76px (+10% height)
    fireEvent.pointerDown(stickerNode, { clientX: 250, clientY: 320 });
    fireEvent.pointerMove(window, { clientX: 318, clientY: 396 });
    fireEvent.pointerUp(window, { clientX: 318, clientY: 396 });

    const afterDrag = useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!;
    expect(afterDrag.styleConfig.x).toBeCloseTo(startX + 10, 1);
    expect(afterDrag.styleConfig.y).toBeCloseTo(startY + 10, 1);

    // Drag far off bottom-right edge -> allows partial overflow while keeping >=25% visible
    fireEvent.pointerDown(stickerNode, { clientX: 200, clientY: 200 });
    fireEvent.pointerMove(window, { clientX: 4000, clientY: 4000 });
    fireEvent.pointerUp(window, { clientX: 4000, clientY: 4000 });
    const clampedEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!;
    expect(clampedEl.styleConfig.x!).toBeGreaterThan(100 - clampedEl.styleConfig.width!);
    expect(clampedEl.styleConfig.x!).toBeLessThanOrEqual(100 - clampedEl.styleConfig.width! * 0.25 + 0.01);
    expect(clampedEl.styleConfig.y!).toBeGreaterThanOrEqual(0);
    expect(clampedEl.styleConfig.y!).toBeLessThan(100);

    // Resize via corner handle (preserving aspect ratio)
    const seHandle = document.querySelector('[data-resize-handle="se"]') as HTMLElement;
    fireEvent.pointerDown(seHandle, { clientX: 300, clientY: 300 });
    fireEvent.pointerMove(window, { clientX: 460, clientY: 460 });
    fireEvent.pointerUp(window, { clientX: 460, clientY: 460 });
    const resizedEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!;
    expect(resizedEl.styleConfig.width!).toBeGreaterThan(afterDrag.styleConfig.width!);
    // Aspect ratio preserved (clamped height derived from width & natural aspect)
    const expectedBounds = clampStickerBounds({
      x: resizedEl.styleConfig.x!,
      y: resizedEl.styleConfig.y!,
      width: resizedEl.styleConfig.width!,
      aspectRatioHW: 306 / 267,
    });
    expect(resizedEl.styleConfig.height).toBeCloseTo(expectedBounds.height, 1);

    // Rotate via toolbar +15° & rotation handle
    fireEvent.click(screen.getByRole('button', { name: /Rotate element 15 degrees/i }));
    expect(
      useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!.styleConfig.rotation
    ).toBe(15);

    const rotHandle = document.querySelector('[data-rotate-handle="true"]') as HTMLElement;
    fireEvent.pointerDown(rotHandle, { clientX: 300, clientY: 260 });
    fireEvent.pointerMove(window, { clientX: 340, clientY: 300 });
    fireEvent.pointerUp(window, { clientX: 340, clientY: 300 });
    expect(
      useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!.styleConfig.rotation
    ).not.toBe(15);

    // Lock prevents dragging
    fireEvent.click(screen.getByRole('button', { name: /Lock element/i }));
    const lockedCoords = {
      x: useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!.styleConfig.x,
      y: useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!.styleConfig.y,
    };
    fireEvent.pointerDown(stickerNode, { clientX: 200, clientY: 200 });
    fireEvent.pointerMove(window, { clientX: 50, clientY: 50 });
    fireEvent.pointerUp(window, { clientX: 50, clientY: 50 });
    expect(
      useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!.styleConfig.x
    ).toBe(lockedCoords.x);
    fireEvent.click(screen.getByRole('button', { name: /Unlock element/i }));

    // Duplicate & layer ordering
    fireEvent.click(screen.getByRole('button', { name: /Duplicate element/i }));
    const stickersAfterDup = useEditorStore
      .getState()
      .pages[0].elements.filter((el) => el.type === 'sticker');
    expect(stickersAfterDup).toHaveLength(2);
    const secondId = useEditorStore.getState().selectedElementId!;
    expect(secondId).not.toBe(firstId);
    expect(stickersAfterDup[1].styleConfig.zIndex!).toBeGreaterThan(
      stickersAfterDup[0].styleConfig.zIndex!
    );

    fireEvent.click(screen.getByRole('button', { name: /Layer stacking order/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Send to back/i }));
    const zFirst = useEditorStore
      .getState()
      .pages[0].elements.find((e) => e.id === firstId)!.styleConfig.zIndex!;
    const zSecond = useEditorStore
      .getState()
      .pages[0].elements.find((e) => e.id === secondId)!.styleConfig.zIndex!;
    expect(zSecond).toBeLessThan(zFirst);

    fireEvent.click(screen.getByRole('button', { name: /Layer stacking order/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Bring to front/i }));
    expect(
      useEditorStore.getState().pages[0].elements.find((e) => e.id === secondId)!.styleConfig.zIndex!
    ).toBeGreaterThan(
      useEditorStore.getState().pages[0].elements.find((e) => e.id === firstId)!.styleConfig.zIndex!
    );

    // Delete & Backspace inside input must NOT delete sticker
    fireEvent.click(screen.getByRole('tab', { name: 'Details' }));
    const titleInput = screen.getByLabelText(/Letter Title/i);
    fireEvent.keyDown(titleInput, { key: 'Backspace' });
    expect(
      useEditorStore.getState().pages[0].elements.filter((el) => el.type === 'sticker')
    ).toHaveLength(2);

    // Delete via window keydown removes selected sticker, then Undo restores it
    fireEvent.keyDown(window, { key: 'Delete' });
    expect(
      useEditorStore.getState().pages[0].elements.filter((el) => el.type === 'sticker')
    ).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: /Undo last edit/i }));
    expect(
      useEditorStore.getState().pages[0].elements.filter((el) => el.type === 'sticker')
    ).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: /Redo edit/i }));
    expect(
      useEditorStore.getState().pages[0].elements.filter((el) => el.type === 'sticker')
    ).toHaveLength(1);

    // Escape deselects active sticker
    fireEvent.pointerDown(document.querySelector(`[data-sticker-id="${firstId}"]`)!);
    expect(useEditorStore.getState().selectedElementId).toBe(firstId);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useEditorStore.getState().selectedElementId).toBeNull();
  });

  it('preserves stickers across stationery changes and isolates collections per page cleanly', () => {
    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Blush Butterfly to letter/i }));
    expect(
      useEditorStore.getState().pages[0].elements.filter((e) => e.type === 'sticker')
    ).toHaveLength(1);

    // Switch back to Details and change stationery
    fireEvent.click(screen.getByRole('tab', { name: 'Details' }));
    fireEvent.click(screen.getByRole('button', { name: 'Green Flag' }));
    fireEvent.click(screen.getByRole('button', { name: 'Blossom Letter' }));
    expect(
      useEditorStore.getState().pages[0].elements.filter((e) => e.type === 'sticker')
    ).toHaveLength(1);

    // Add Page 2 (confirm dialog) -> Page 2 starts empty; switch back to Page 1 -> sticker still present
    fireEvent.click(screen.getByRole('button', { name: /Add Page/i }));
    fireEvent.click(screen.getByRole('button', { name: /Create New Page/i }));
    expect(
      useEditorStore.getState().pages[1].elements.filter((e) => e.type === 'sticker')
    ).toHaveLength(0);
    expect(document.querySelector('[data-testid="sticker-layer-in-front-of-text"]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(document.querySelector('[data-testid="sticker-layer-in-front-of-text"]')).toBeInTheDocument();
  });

  it('persists decorative elements in local drafts, restores in Preview modal without handles, and renders in cloud drafts & public letters', async () => {
    const { unmount } = renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Gold Botanical Wax Seal to letter/i }));
    const stickerId = useEditorStore.getState().selectedElementId!;
    useEditorStore.getState().updateStickerTransform(stickerId, {
      x: 62,
      y: 70,
      width: 18,
      rotation: 24,
    });

    fireEvent.click(document.getElementById('btn-save-draft')!);
    const rawSaved = window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)!;
    expect(rawSaved).toContain('gold-botanical-wax-seal');
    expect(rawSaved).toContain('"rotation":24');

    // Preview renders read-only sticker without selection/resize/rotate handles
    fireEvent.click(document.getElementById('btn-preview-letter')!);
    const previewModal = document.getElementById('letter-full-preview-modal')!;
    expect(previewModal.querySelector(`[data-sticker-id="${stickerId}"]`)).toBeInTheDocument();
    expect(previewModal.querySelector('[data-resize-handle]')).toBeNull();
    expect(previewModal.querySelector('[data-rotate-handle]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Close letter preview/i }));

    // Reopen draft -> restored with transformed coordinates & rotation
    unmount();
    useEditorStore.getState().resetDraft('birthday');
    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );
    const restoredSticker = useEditorStore
      .getState()
      .pages[0].elements.find((e) => e.id === stickerId)!;
    expect(restoredSticker.styleConfig.x).toBe(62);
    expect(restoredSticker.styleConfig.y).toBe(70);
    expect(restoredSticker.styleConfig.rotation).toBe(24);

    // Cloud draft hydration preserves decorative elements
    cleanup();
    const cloudLetter: CloudLetter = {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      ownerId: 'user-1',
      title: 'Cloud Scrapbook',
      recipientName: 'Elena',
      templateId: 'birthday',
      templateType: 'birthday',
      status: 'draft',
      isPublic: false,
      envelopeConfig: {
        envelopeColor: '#FFF9E8',
        waxSealColor: '#7A1C24',
        waxSealType: 'flower',
      },
      environmentalEffect: 'petals',
      musicUrl: null,
      content: {
        closingSignature: 'Lovingly',
        pages: [
          {
            id: 'page-1',
            letterId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
            orderIndex: 0,
            layoutType: 'centered',
            backgroundConfig: { color: '#FFF6D0', texture: 'paper-dots', botanicalTrim: true },
            elements: [
              {
                id: 'el-1',
                pageId: 'page-1',
                type: 'text',
                content: { text: 'Hello cloud scrapbook.' },
                styleConfig: { fontFamily: 'display', fontSize: 'md', textAlign: 'left', italic: false },
                orderIndex: 0,
              },
              {
                id: 'sticker-cloud-1',
                pageId: 'page-1',
                type: 'sticker',
                content: {
                  stickerId: 'teddy-reading-book',
                  url: '/assets/elements/teddies/teddy-reading-book.png',
                  caption: 'Teddy Reading Book',
                },
                styleConfig: {
                  x: 18,
                  y: 64,
                  width: 22,
                  height: 24,
                  rotation: -12,
                  zIndex: 3,
                  locked: true,
                },
                orderIndex: 1,
              },
            ],
          },
        ],
        activePageId: 'page-1',
        selectedElementId: null,
      },
      version: 2,
      lastAutoSavedAt: '2026-12-09T00:00:00.000Z',
      publishedAt: null,
      shareToken: null,
      createdAt: '2026-12-09T00:00:00.000Z',
      updatedAt: '2026-12-09T00:00:00.000Z',
    };

    useAuthStore.setState({
      user: { id: 'user-1', email: 'elena@example.com', fullName: 'Elena', avatarUrl: null },
      session: { access_token: 'tok' } as never,
      status: 'authenticated',
      isConfigured: true,
    });
    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    vi.spyOn(lettersApi, 'get').mockResolvedValue(cloudLetter);

    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>,
      [`/create?letterId=${cloudLetter.id}`]
    );

    await waitFor(() => {
      expect(document.querySelector('[data-sticker-id="sticker-cloud-1"]')).toBeInTheDocument();
    });
    const hydratedCloudSticker = useEditorStore
      .getState()
      .pages[0].elements.find((e) => e.id === 'sticker-cloud-1')!;
    expect(hydratedCloudSticker.styleConfig.locked).toBe(true);
    expect(hydratedCloudSticker.styleConfig.rotation).toBe(-12);

    // Public recipient view renders placed sticker cleanly without handles
    cleanup();
    const publicView: PublicLetterView = {
      title: cloudLetter.title,
      recipientName: cloudLetter.recipientName,
      templateType: 'birthday',
      envelopeConfig: cloudLetter.envelopeConfig,
      environmentalEffect: 'none',
      musicUrl: null,
      closingSignature: cloudLetter.content.closingSignature,
      pages: cloudLetter.content.pages,
      publishedAt: '2026-12-09T00:00:00.000Z',
    };
    vi.spyOn(publicLettersApi, 'getByToken').mockResolvedValue(publicView);

    renderWithQuery(
      <Routes>
        <Route path="/v/:token" element={<RecipientLetterPage />} />
      </Routes>,
      ['/v/ValidRecipientToken_0123456789abcdefghijk']
    );

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Open envelope addressed to Elena/i })
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Elena/i }));
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /Read Full Stationery Sheet/i },
        { timeout: 7000 }
      )
    );

    const recipientSticker = await waitFor(() => {
      const el = document.querySelector('[data-sticker-id="sticker-cloud-1"]');
      expect(el).toBeInTheDocument();
      return el as HTMLElement;
    });
    expect(recipientSticker.style.left).toBe('18%');
    expect(recipientSticker.style.top).toBe('64%');
    expect(recipientSticker.querySelector('img')).toHaveAttribute(
      'src',
      '/assets/elements/teddies/teddy-reading-book.png'
    );
    expect(document.querySelector('[data-resize-handle]')).toBeNull();
    expect(document.querySelector('[data-rotate-handle]')).toBeNull();
  }, 12000);

  it('supports horizontal/vertical flip combined with rotation & resize, behind/in-front-of-text layers, freeform edge clipping, Reset Position, legacy defaults, and published parity', async () => {
    const { unmount } = renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    const sheet = document.getElementById('letter-sheet')!;
    expect(sheet.className).toContain('overflow-visible');
    vi.spyOn(sheet, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 680,
      height: 760,
      right: 680,
      bottom: 760,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // 1. Add a burgundy ribbon, resize, rotate, flip horizontally + vertically, and position partly outside top-left edge
    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByRole('button', { name: /Add Burgundy Satin Bow to letter/i }));
    const ribbonId = useEditorStore.getState().selectedElementId!;

    fireEvent.click(screen.getByRole('button', { name: /Rotate element 15 degrees/i }));
    fireEvent.click(screen.getByRole('button', { name: /Flip horizontal/i }));
    fireEvent.click(screen.getByRole('button', { name: /Flip vertical/i }));

    let ribbonEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === ribbonId)!;
    expect(ribbonEl.styleConfig.rotation).toBe(15);
    expect(ribbonEl.styleConfig.flipX).toBe(true);
    expect(ribbonEl.styleConfig.flipY).toBe(true);

    // Drag partially outside top-left edge -> negative X and negative Y preserved without shrinking
    const initialRibbonWidth = ribbonEl.styleConfig.width!;
    const selectionDragFrame = document.querySelector(`[data-selection-drag-frame="${ribbonId}"]`)!;
    fireEvent.pointerDown(selectionDragFrame, { clientX: 300, clientY: 300 });
    fireEvent.pointerMove(window, { clientX: -120, clientY: -200 });
    fireEvent.pointerUp(window, { clientX: -120, clientY: -200 });

    ribbonEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === ribbonId)!;
    expect(ribbonEl.styleConfig.x!).toBeLessThan(0);
    expect(ribbonEl.styleConfig.y!).toBeLessThan(0);
    expect(ribbonEl.styleConfig.width).toBe(initialRibbonWidth);

    // Clipped artwork layer uses overflow-hidden while selection overlay stays overflow-visible
    const frontLayer = document.querySelector('[data-testid="sticker-layer-in-front-of-text"]')!;
    expect(frontLayer.className).toContain('overflow-hidden');
    expect(frontLayer.className).toContain('z-[25]');
    const selectionOverlay = document.querySelector('[data-testid="sticker-selection-overlay"]')!;
    expect(selectionOverlay.className).toContain('overflow-visible');

    // Resize while partly outside edge -> preserves flips, rotation, and negative overflow
    const seHandle = document.querySelector('[data-resize-handle="se"]') as HTMLElement;
    fireEvent.pointerDown(seHandle, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 180, clientY: 180 });
    fireEvent.pointerUp(window, { clientX: 180, clientY: 180 });
    ribbonEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === ribbonId)!;
    expect(ribbonEl.styleConfig.flipX).toBe(true);
    expect(ribbonEl.styleConfig.flipY).toBe(true);
    expect(ribbonEl.styleConfig.rotation).toBe(15);

    // Reset Position restores element smoothly to visible center (and Undo reverts it)
    fireEvent.click(screen.getByRole('button', { name: /Reset position/i }));
    ribbonEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === ribbonId)!;
    expect(ribbonEl.styleConfig.x!).toBeGreaterThan(20);
    expect(ribbonEl.styleConfig.y!).toBeCloseTo(42, 1);

    fireEvent.click(screen.getByRole('button', { name: /Undo last edit/i }));
    ribbonEl = useEditorStore.getState().pages[0].elements.find((e) => e.id === ribbonId)!;
    expect(ribbonEl.styleConfig.x!).toBeLessThan(0);

    // 2. Add a rose branch, send it behind text, flip horizontally, and place past bottom-right edge
    fireEvent.click(screen.getByRole('button', { name: /Add Rose Bouquet With Bow to letter/i }));
    const roseId = useEditorStore.getState().selectedElementId!;
    fireEvent.click(screen.getByRole('button', { name: /Send behind text/i }));
    fireEvent.click(screen.getByRole('button', { name: /Flip horizontal/i }));
    useEditorStore.getState().updateStickerTransform(roseId, { x: 86, y: 84 });

    const behindLayer = document.querySelector('[data-testid="sticker-layer-behind-text"]')!;
    expect(behindLayer).toBeInTheDocument();
    expect(behindLayer.className).toContain('z-[15]');
    expect(behindLayer.className).toContain('overflow-hidden');
    expect(behindLayer.querySelector(`[data-sticker-id="${roseId}"]`)).toBeInTheDocument();

    const roseImg = behindLayer.querySelector(`[data-sticker-id="${roseId}"] img`) as HTMLElement;
    expect(roseImg.style.transform).toContain('scaleX(-1)');

    // Save locally & reload -> restores flipX, flipY, layerPosition, and negative coordinates
    fireEvent.click(document.getElementById('btn-save-draft')!);
    unmount();
    useEditorStore.getState().resetDraft('birthday');
    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    const restoredRibbon = useEditorStore.getState().pages[0].elements.find((e) => e.id === ribbonId)!;
    const restoredRose = useEditorStore.getState().pages[0].elements.find((e) => e.id === roseId)!;
    expect(restoredRibbon.styleConfig.flipX).toBe(true);
    expect(restoredRibbon.styleConfig.flipY).toBe(true);
    expect(restoredRibbon.styleConfig.x!).toBeLessThan(0);
    expect(restoredRose.styleConfig.layerPosition).toBe('behind-text');
    expect(restoredRose.styleConfig.x).toBe(86);

    // Check Preview modal renders BOTH behind-text and in-front-of-text clipped layers cleanly
    fireEvent.click(document.getElementById('btn-preview-letter')!);
    const previewModal = document.getElementById('letter-full-preview-modal')!;
    expect(
      previewModal.querySelector('[data-testid="sticker-layer-behind-text"]')
    ).toBeInTheDocument();
    expect(
      previewModal.querySelector('[data-testid="sticker-layer-in-front-of-text"]')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close letter preview/i }));

    // Legacy draft compatibility (no flipX/flipY/layerPosition stored) defaults safely
    cleanup();
    const pagesSnapshot = useEditorStore.getState().pages;
    const publicView: PublicLetterView = {
      title: 'Scrapbook Parity',
      recipientName: 'Julian',
      templateType: 'birthday',
      envelopeConfig: { envelopeColor: '#FFF9E8', waxSealColor: '#7A1C24', waxSealType: 'flower' },
      environmentalEffect: 'none',
      musicUrl: null,
      closingSignature: 'Warmly',
      pages: [
        {
          ...pagesSnapshot[0],
          elements: [
            pagesSnapshot[0].elements[0],
            restoredRose,
            {
              id: 'legacy-sticker',
              pageId: 'page-1',
              type: 'sticker',
              content: {
                stickerId: 'rose-wax-seal',
                url: '/assets/elements/stamps_seals/rose-wax-seal.png',
                caption: 'Rose Wax Seal',
              },
              styleConfig: { x: 40, y: 30, width: 15, height: 15, rotation: 0 },
              orderIndex: 2,
            },
          ],
        },
      ],
      publishedAt: '2026-12-09T00:00:00.000Z',
    };

    vi.spyOn(publicLettersApi, 'getByToken').mockResolvedValue(publicView);
    renderWithQuery(
      <Routes>
        <Route path="/v/:token" element={<RecipientLetterPage />} />
      </Routes>,
      ['/v/ValidScrapbookToken_0123456789abcdefgh']
    );

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Open envelope addressed to Julian/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Open envelope addressed to Julian/i }));
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /Read Full Stationery Sheet/i },
        { timeout: 7000 }
      )
    );

    await waitFor(() => {
      expect(
        document.querySelector('[data-testid="sticker-layer-behind-text"]')
      ).toBeInTheDocument();
    });
    const recBehind = document.querySelector('[data-testid="sticker-layer-behind-text"]')!;
    const recFront = document.querySelector('[data-testid="sticker-layer-in-front-of-text"]')!;
    expect(recBehind.className).toContain('overflow-hidden');
    expect(recBehind.querySelector(`[data-sticker-id="${roseId}"]`)).toBeInTheDocument();
    // Legacy sticker defaults cleanly to in-front-of-text with flipX/flipY false
    const legacyEl = recFront.querySelector('[data-sticker-id="legacy-sticker"]')!;
    expect(legacyEl).toHaveAttribute('data-sticker-flip-x', 'false');
    expect(legacyEl).toHaveAttribute('data-sticker-flip-y', 'false');
    expect(legacyEl).toHaveAttribute('data-sticker-layer', 'in-front-of-text');
  }, 12000);

  it('renders the screenshot letter with identical editor and recipient canvas composition', async () => {
    const title = 'ik peg andar sufi dhurandhar';
    const recipientName = 'Sufi';
    const message =
      'Sufi bhai bhot hee bdia gal h tu yeh chhota sa gift tere liye ❤️💕\n' +
      '💙🩵💜🤎🖤🩶🤍❤️‍🔥❤️‍🩹❣️💕💞💓💗💖💘💝';
    const closingSignature = 'With love from kaushik';
    const stickerPlacements = [
      {
        id: 'rose-bouquet-with-bow',
        x: 54,
        y: 7,
        width: 43,
        rotation: -7,
        layer: 'behind-text' as const,
      },
      {
        id: 'teddy-flower-bouquet',
        x: 5,
        y: 66,
        width: 19,
        rotation: 0,
        layer: 'in-front-of-text' as const,
      },
      {
        id: 'cherry-blossom-branch',
        x: 70,
        y: 43,
        width: 27,
        rotation: 8,
        layer: 'in-front-of-text' as const,
      },
      {
        id: 'eucalyptus-floral-sprig',
        x: 40,
        y: 72,
        width: 29,
        rotation: -4,
        layer: 'behind-text' as const,
      },
    ];

    renderWithQuery(
      <Routes>
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    );

    act(() => {
      const store = useEditorStore.getState();
      store.setTitle(title);
      store.setRecipientName(recipientName);
      store.updatePrimaryMessage(message);
      store.setClosingSignature(closingSignature);

      stickerPlacements.forEach((placement) => {
        const asset = DECORATIVE_ELEMENTS_CATALOG.find((item) => item.id === placement.id)!;
        store.addStickerElement(asset);
        const elementId = useEditorStore.getState().selectedElementId!;
        store.updateStickerTransform(elementId, {
          x: placement.x,
          y: placement.y,
          width: placement.width,
          rotation: placement.rotation,
          containerAspectWH: 1,
        });
        store.setElementLayerPosition(elementId, placement.layer);
      });
    });

    const editorCanvas = document.querySelector<HTMLElement>('[data-letter-canvas]')!;
    const readComposition = (canvas: HTMLElement) => ({
      width: canvas.dataset.canvasWidth,
      height: canvas.dataset.canvasHeight,
      aspect: Number(canvas.dataset.canvasWidth) / Number(canvas.dataset.canvasHeight),
      heading: {
        text: canvas.querySelector('[data-letter-heading]')?.textContent,
        className: canvas
          .querySelector('[data-letter-heading]')
          ?.className.split(/\s+/)
          .filter((name) => name && name !== 'cursor-text')
          .join(' '),
      },
      recipient: {
        text: canvas.querySelector('[data-letter-recipient-name]')?.textContent,
        className: canvas.querySelector('[data-letter-recipient-name]')?.className,
      },
      message: {
        text: canvas.querySelector('[data-letter-message]')?.textContent,
        className: canvas
          .querySelector('[data-letter-message]')
          ?.className.split(/\s+/)
          .filter((name) => name && name !== 'cursor-text')
          .join(' '),
      },
      signature: {
        text: canvas.querySelector('[data-letter-signature]')?.textContent,
        className: canvas.querySelector('[data-letter-signature]')?.className,
      },
      stickers: Array.from(canvas.querySelectorAll<HTMLElement>('[data-sticker-id]')).map((el) => ({
        id: el.dataset.stickerId,
        layer: el.dataset.stickerLayer,
        left: el.style.left,
        top: el.style.top,
        width: el.style.width,
        rotation: el.firstElementChild instanceof HTMLElement
          ? el.firstElementChild.style.transform
          : '',
        zIndex: el.style.zIndex,
        flipX: el.dataset.stickerFlipX,
        flipY: el.dataset.stickerFlipY,
        src: el.querySelector('img')?.getAttribute('src'),
      })),
      trimAssets: Array.from(canvas.querySelectorAll<HTMLElement>('[data-letter-trim] img')).map(
        (image) => image.getAttribute('src')
      ),
    });

    expect(editorCanvas).toHaveAttribute('data-canvas-width', '680');
    expect(editorCanvas).toHaveAttribute('data-canvas-height', '680');
    const editorComposition = readComposition(editorCanvas);
    expect(editorComposition.heading.text).toBe(title);
    expect(editorComposition.recipient.text).toContain(recipientName);
    expect(editorComposition.message.text).toContain('Sufi bhai bhot hee bdia');
    expect(editorComposition.signature.text).toBe(closingSignature);
    expect(editorComposition.aspect).toBe(1);
    expect(editorComposition.stickers).toHaveLength(stickerPlacements.length);

    const serialized = buildCloudLetterInput(useEditorStore.getState(), false);
    const page = serialized.content!.pages![0];
    expect(page.elements.filter((element) => element.type === 'sticker')).toHaveLength(
      stickerPlacements.length
    );

    cleanup();
    const publicView: PublicLetterView = {
      title,
      recipientName,
      templateType: 'birthday',
      envelopeConfig: {
        envelopeColor: '#FFF9E8',
        waxSealColor: '#7A1C24',
        waxSealType: 'flower',
      },
      environmentalEffect: 'none',
      musicUrl: null,
      closingSignature,
      pages: serialized.content!.pages!,
      publishedAt: new Date().toISOString(),
    };
    vi.spyOn(publicLettersApi, 'getByToken').mockResolvedValue(publicView);

    renderWithQuery(
      <Routes>
        <Route path="/v/:token" element={<RecipientLetterPage />} />
      </Routes>,
      ['/v/ScreenshotParityToken_0123456789abcdefgh']
    );

    fireEvent.click(
      await screen.findByRole('button', { name: /Open envelope addressed to Sufi/i })
    );
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /Read Full Stationery Sheet/i },
        { timeout: 7000 }
      )
    );

    const recipientCanvas = await screen.findByTestId('letter-canvas');
    const recipientComposition = readComposition(recipientCanvas);
    expect(recipientComposition).toEqual(editorComposition);
    expect(
      recipientCanvas.querySelector('[data-testid="sticker-layer-behind-text"]')
    ).toBeInTheDocument();
    expect(
      recipientCanvas.querySelector('[data-testid="sticker-layer-in-front-of-text"]')
    ).toBeInTheDocument();
  }, 12000);
});
