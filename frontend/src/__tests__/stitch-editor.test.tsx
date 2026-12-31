import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import CreatePage from '../pages/Create';
import { resolveStationerySheetUrl } from '../components/editor/editorOptions';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../stores/editor';

function renderCreatePage(initialEntry = '/create') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/create" element={<CreatePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Stitch Studio Editor Integration', () => {
  beforeEach(() => {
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
    cleanup();
  });

  it('updates live letter preview and Heartseal preview card as user edits Details panel', () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Recipient Name/i), {
      target: { value: 'Clara Vance' },
    });
    fireEvent.change(screen.getByLabelText(/Letter Title/i), {
      target: { value: 'Afternoon Notes' },
    });
    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'Warm tea by the conservatory window.' },
    });
    fireEvent.change(screen.getByLabelText(/Closing Signature/i), {
      target: { value: 'Yours always, Julian' },
    });

    expect(document.getElementById('preview-title')).toHaveTextContent('Afternoon Notes');
    expect(document.getElementById('preview-salutation')).toHaveTextContent('Dearest Clara Vance,');
    expect(document.getElementById('preview-body')).toHaveTextContent(
      'Warm tea by the conservatory window.'
    );
    expect(document.getElementById('preview-signature')).toHaveTextContent('Yours always, Julian');
    expect(document.getElementById('letter-progress-count')).toHaveTextContent('5 / 5');

    fireEvent.click(screen.getByRole('tab', { name: 'Seal & Send' }));
    expect(document.getElementById('envelope-recipient')).toHaveTextContent('Clara Vance');
  });

  it('switches across all 5 vertical sidebar tabs and updates typography, ink, elements, and Writing Aid', () => {
    renderCreatePage();

    // Design tab: typography & ink
    fireEvent.click(screen.getByRole('tab', { name: 'Design' }));
    fireEvent.click(screen.getByRole('button', { name: /Dancing Script/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Forest' }));

    expect(document.getElementById('paper-status-label')).toHaveTextContent('Dancing Script');
    const activeEl = useEditorStore.getState().pages[0].elements[0];
    expect(activeEl.styleConfig.fontFamily).toBe('script');
    expect(activeEl.styleConfig.color).toBe('#2D5A27');
    expect(document.getElementById('preview-body')).toHaveStyle({ color: '#2D5A27' });

    fireEvent.click(screen.getByRole('button', { name: 'Clean Hairline' }));
    expect(document.getElementById('botanical-corner')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Pressed Botanicals' }));
    expect(document.getElementById('botanical-corner')).toBeInTheDocument();

    // Writing Aid inserts suggestion cleanly
    fireEvent.click(screen.getByRole('tab', { name: 'Writing Aid' }));
    fireEvent.click(screen.getAllByRole('button', { name: /Insert Suggestion/i })[0]);
    expect(useEditorStore.getState().pages[0].elements[0].content.text).toContain(
      'morning light'
    );

    // Seal & Send wax seal color
    fireEvent.click(screen.getByRole('tab', { name: 'Seal & Send' }));
    fireEvent.click(screen.getByRole('button', { name: 'Gold' }));
    expect(useEditorStore.getState().envelopeConfig.waxSealColor).toBe('#C9A86A');
  });

  it('removes standalone paper-tone controls and switches between design and preview views', () => {
    renderCreatePage();

    expect(screen.queryByText('Paper Texture & Tone')).not.toBeInTheDocument();
    [
      'Butter Cream',
      'Parchment',
      'Golden Cream',
      'Vintage Sepia',
      'Blossom Blush',
      'Pressed Sage',
      'Botanical Sage',
      'Vintage Tea',
      'Ivory Cotton',
    ].forEach((paperName) => {
      expect(screen.queryByRole('button', { name: new RegExp(`^${paperName}$`) })).toBeNull();
    });

    const workspaceView = screen.getByRole('group', { name: 'Letter workspace view' });
    const previewButton = within(workspaceView).getByRole('button', { name: 'Preview' });
    fireEvent.click(previewButton);
    expect(previewButton).toHaveAttribute('aria-pressed', 'true');

    const designButton = within(workspaceView).getByRole('button', { name: 'Design' });
    fireEvent.click(designButton);
    expect(designButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('supports document-wide editing, manual page navigation, Preview modal, and page indicators', () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'Page one text.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Add Page/i }));
    fireEvent.click(screen.getByRole('button', { name: /Create New Page/i }));
    expect(document.getElementById('page-badge-panel')).toHaveTextContent('Page 2 of 2');
    expect(document.getElementById('sheet-page-number')).toHaveTextContent('Sheet II');

    expect(screen.getByLabelText(/Your Message/i)).toHaveValue('Page one text.');
    expect(document.getElementById('preview-body')).toHaveTextContent(
      'Your heartfelt message will appear here as you write...'
    );

    // Preview button opens full-sheet preview modal
    fireEvent.click(document.getElementById('btn-preview-letter')!);
    expect(document.getElementById('letter-full-preview-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close letter preview/i }));
    expect(document.getElementById('letter-full-preview-modal')).toBeNull();

    // Navigate back via Prev button
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(document.getElementById('page-badge-panel')).toHaveTextContent('Page 1 of 2');
    expect(document.getElementById('sheet-page-number')).toHaveTextContent('Sheet I');
  });

  it('does not offer destructive removal for auto-paginated pages', () => {
    renderCreatePage();

    act(() => {
      const editor = useEditorStore.getState();
      editor.updatePrimaryMessage('Content that continues onto a second page.');
      editor.reflowPrimaryMessage(['Content that continues ', 'onto a second page.']);
    });

    expect(useEditorStore.getState().pages).toHaveLength(2);
    expect(useEditorStore.getState().pages[1].id).toMatch(/^auto-page-/);
    expect(screen.queryByRole('button', { name: /Remove page/i })).not.toBeInTheDocument();
    expect(document.getElementById('preview-body')).toHaveTextContent('Content that continues');
  });

  it('keeps the editor document and selected preview page synchronized after reflow', async () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'First page carries on to the second page.' },
    });
    act(() => {
      useEditorStore.getState().reflowPrimaryMessage(['First page carries ', 'on to the second page.']);
    });

    expect(screen.getByLabelText(/Your Message/i)).toHaveValue(
      'First page carries on to the second page.'
    );
    expect(document.getElementById('preview-body')).toHaveTextContent('First page carries');

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(document.getElementById('preview-body')).toHaveTextContent('on to the second page.');
    expect(document.getElementById('page-badge-panel')).toHaveTextContent('Page 2 of 2');
  });

  it('supports Undo/Redo, 8 stationery styles without text loss, formatting toolbar, and Save Draft', () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Recipient Name/i), {
      target: { value: 'Maya' },
    });
    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'First message' },
    });

    // Switch across stationery presets without losing content
    fireEvent.click(screen.getByRole('button', { name: 'Green Flag' }));
    expect(useEditorStore.getState().templateId).toBe('apology');
    expect(useEditorStore.getState().recipientName).toBe('Maya');

    fireEvent.click(screen.getByRole('button', { name: 'Blossom Letter' }));
    expect(document.getElementById('letter-sheet')!.style.backgroundImage).toContain(
      '/assets/stationery/blossom-letter-2400x3360.jpg'
    );

    fireEvent.click(screen.getByRole('button', { name: /Undo last edit/i }));
    expect(useEditorStore.getState().templateId).toBe('apology');

    fireEvent.click(screen.getByRole('button', { name: /Redo edit/i }));
    expect(document.getElementById('letter-sheet')!.style.backgroundImage).toContain(
      '/assets/stationery/blossom-letter-2400x3360.jpg'
    );

    // Formatting toolbar Bold & Italic
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(useEditorStore.getState().pages[0].elements[0].content.text).toContain('**');

    // Save Draft & verify local persistence
    fireEvent.click(document.getElementById('btn-save-draft')!);
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('First message');

    // Simulate reload
    cleanup();
    useEditorStore.getState().resetDraft('birthday');
    renderCreatePage();
    expect(useEditorStore.getState().recipientName).toBe('Maya');
    expect(document.getElementById('preview-body')).toHaveTextContent('First message');
  });

  it('opens Envelope Preview modal on Continue to Envelope and allows returning to edit', async () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Recipient Name/i), {
      target: { value: 'Elena' },
    });
    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'Happy birthday, Elena!' },
    });

    fireEvent.click(document.getElementById('btn-continue-envelope')!);

    expect(document.getElementById('envelope-modal')).toBeInTheDocument();
    expect(document.getElementById('modal-recipient')).toHaveTextContent('Elena');
    expect(
      screen.getByRole('button', { name: /Open envelope addressed to Elena/i })
    ).toBeInTheDocument();

    fireEvent.click(document.getElementById('btn-back-edit')!);
    await waitFor(() => {
      expect(document.getElementById('envelope-modal')).toBeNull();
    });
  });

  it('renders extracted Editor decorative assets and supports Design & Elements toggles', () => {
    renderCreatePage();

    expect(screen.getByAltText(/Vintage garden postage stamp/i)).toHaveAttribute(
      'src',
      '/assets/editor/editor-stamp.svg'
    );
    expect(screen.getByAltText(/Burgundy botanical postal decoration/i)).toHaveAttribute(
      'src',
      '/assets/editor/editor-burgundy-sprig.svg'
    );
    expect(screen.getByAltText(/Lavender and baby's breath bouquet/i)).toHaveAttribute(
      'src',
      '/assets/editor/editor-lavender-bouquet.svg'
    );

    // Design tab font size and alignment
    fireEvent.click(screen.getByRole('tab', { name: 'Design' }));
    fireEvent.click(screen.getByRole('button', { name: 'L' }));
    fireEvent.click(screen.getByRole('button', { name: 'Center' }));
    const activeEl = useEditorStore.getState().pages[0].elements[0];
    expect(activeEl.styleConfig.fontSize).toBe('lg');
    expect(activeEl.styleConfig.textAlign).toBe('center');

    // Individual decorative toggles in Elements tab
    fireEvent.click(screen.getByRole('tab', { name: 'Elements' }));
    fireEvent.click(screen.getByLabelText(/Postage Stamp & Postmark/i));
    expect(screen.queryByAltText(/Vintage garden postage stamp/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Botanical Corner Illustrations/i));
    expect(screen.queryByAltText(/Lavender and baby's breath bouquet/i)).not.toBeInTheDocument();
  });

  it('supports The Heartseal states inside Seal & Send: Ready -> Sealed With Love -> Reverse Secret Message', async () => {
    renderCreatePage();

    fireEvent.click(screen.getByRole('tab', { name: 'Seal & Send' }));

    const stampBtn = document.getElementById('heartseal-stamp-button')!;
    const statusBadge = document.getElementById('heartseal-status-badge')!;
    const stampImg = screen.getByAltText(/Ornate burgundy heart vintage postage stamp/i);

    expect(stampImg).toHaveAttribute('src', '/assets/editor/heartseal-stamp.png');
    expect(statusBadge).toHaveTextContent('READY TO SEND');
    expect(stampBtn).toHaveAttribute('data-stage', 'ready');
    expect(stampBtn).toHaveAttribute('data-template-variation', 'birthday');
    expect(document.getElementById('heartseal-cancel-mark')).toBeNull();

    fireEvent.click(stampBtn);
    await waitFor(() => {
      expect(statusBadge).toHaveTextContent('SEALED WITH LOVE');
    });
    expect(stampBtn).toHaveAttribute('data-stage', 'sealed');
    expect(document.getElementById('heartseal-cancel-mark')).toBeInTheDocument();

    fireEvent.click(stampBtn);
    expect(stampBtn).toHaveAttribute('data-stage', 'flipped');
    expect(screen.getByText(/For you, with love/i)).toBeInTheDocument();
  });

  it('maps stationery colors to high-resolution Retina 2400x3360 paper textures on the preview sheet', () => {
    expect(resolveStationerySheetUrl('#FFFBFF')).toBe('/assets/stationery/ivory-cotton-2400x3360.jpg');
    expect(resolveStationerySheetUrl('#F5E9D5')).toBe('/assets/stationery/parchment-2400x3360.jpg');
    expect(resolveStationerySheetUrl('#FFF6D0')).toBe('/assets/stationery/butter-cream-2400x3360.jpg');
    expect(resolveStationerySheetUrl('#D8E3D1')).toBe('/assets/stationery/pressed-sage-2400x3360.jpg');

    renderCreatePage();
    const sheet = document.getElementById('letter-sheet')!;
    expect(sheet.style.backgroundImage).toContain('/assets/stationery/butter-cream-2400x3360.jpg');

    fireEvent.click(screen.getByRole('tab', { name: 'Design' }));
    fireEvent.click(screen.getByRole('button', { name: 'Minimal Ivory' }));
    expect(sheet.style.backgroundImage).toContain('/assets/stationery/ivory-cotton-2400x3360.jpg');
  });
});
