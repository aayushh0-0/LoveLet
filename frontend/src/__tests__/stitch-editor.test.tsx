import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import CreatePage from '../pages/Create';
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

  it('updates live letter preview and envelope preview card as user edits Details tab', () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Recipient name/i), {
      target: { value: 'Clara Vance' },
    });
    fireEvent.change(screen.getByLabelText(/Letter title/i), {
      target: { value: 'Afternoon Notes' },
    });
    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'Warm tea by the conservatory window.' },
    });
    fireEvent.change(screen.getByLabelText(/Closing signature/i), {
      target: { value: 'Yours always, Julian' },
    });

    expect(document.getElementById('preview-title')).toHaveTextContent('Afternoon Notes');
    expect(document.getElementById('preview-salutation')).toHaveTextContent('Dearest Clara Vance,');
    expect(document.getElementById('preview-body')).toHaveTextContent(
      'Warm tea by the conservatory window.'
    );
    expect(document.getElementById('preview-signature')).toHaveTextContent('Yours always, Julian');
    expect(document.getElementById('envelope-recipient')).toHaveTextContent('Clara Vance');
  });

  it('switches between Details, Typography, and Paper tabs and updates store/preview', () => {
    renderCreatePage();

    // Switch to Typography tab
    fireEvent.click(screen.getByRole('tab', { name: 'Typography' }));
    fireEvent.click(screen.getByRole('button', { name: /Dancing Script/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Forest' }));

    expect(document.getElementById('paper-status-label')).toHaveTextContent('Dancing Script');
    const activeEl = useEditorStore.getState().pages[0].elements[0];
    expect(activeEl.styleConfig.fontFamily).toBe('script');
    expect(activeEl.styleConfig.color).toBe('#2D5A27');

    // Switch to Paper tab
    fireEvent.click(screen.getByRole('tab', { name: 'Paper' }));
    fireEvent.click(screen.getByRole('button', { name: 'Parchment' }));
    expect(document.getElementById('paper-status-label')).toHaveTextContent('Parchment');

    // Toggle Botanical Trim off and back on
    fireEvent.click(screen.getByRole('button', { name: 'Clean Hairline' }));
    expect(document.getElementById('botanical-corner')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Pressed Botanicals' }));
    expect(document.getElementById('botanical-corner')).toBeInTheDocument();

    // Change wax seal color
    fireEvent.click(screen.getByRole('button', { name: 'Gold' }));
    expect(useEditorStore.getState().envelopeConfig.waxSealColor).toBe('#C9A86A');
  });

  it('supports multi-page navigation, New Page, and Roman numeral sheet indicators', () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'Page one text.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /New Page/i }));
    expect(document.getElementById('page-badge-panel')).toHaveTextContent('Page 2 of 2');
    expect(document.getElementById('sheet-page-number')).toHaveTextContent('Sheet II');

    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'Page two text.' },
    });
    expect(document.getElementById('preview-body')).toHaveTextContent('Page two text.');

    // Navigate back via Prev button
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(document.getElementById('page-badge-panel')).toHaveTextContent('Page 1 of 2');
    expect(document.getElementById('sheet-page-number')).toHaveTextContent('Sheet I');
    expect(document.getElementById('preview-body')).toHaveTextContent('Page one text.');
  });

  it('supports Undo/Redo, template switching without text loss, and local draft restore', () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Recipient name/i), {
      target: { value: 'Maya' },
    });
    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'First message' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'A Heartfelt Apology' }));
    expect(useEditorStore.getState().templateId).toBe('apology');
    expect(useEditorStore.getState().recipientName).toBe('Maya');

    fireEvent.click(screen.getByRole('button', { name: /Undo last edit/i }));
    expect(useEditorStore.getState().templateId).toBe('birthday');

    fireEvent.click(screen.getByRole('button', { name: /Redo edit/i }));
    expect(useEditorStore.getState().templateId).toBe('apology');

    // Save Keepsake & verify persistence
    fireEvent.click(screen.getByRole('button', { name: /Save Keepsake/i }));
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('First message');

    // Simulate reload
    cleanup();
    useEditorStore.getState().resetDraft('birthday');
    renderCreatePage();
    expect(useEditorStore.getState().templateId).toBe('apology');
    expect(useEditorStore.getState().recipientName).toBe('Maya');
    expect(document.getElementById('preview-body')).toHaveTextContent('First message');
  });

  it('opens Envelope Preview modal on Continue to Envelope and allows returning to edit', async () => {
    renderCreatePage();

    fireEvent.change(screen.getByLabelText(/Recipient name/i), {
      target: { value: 'Elena' },
    });
    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'Happy birthday, Elena!' },
    });

    fireEvent.click(document.getElementById('btn-continue-envelope-top')!);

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

  it('renders extracted Editor V2 decorative assets and supports text size, alignment, and decor toggles', () => {
    renderCreatePage();

    expect(screen.getByAltText(/Vintage garden postage stamp/i)).toHaveAttribute(
      'src',
      '/assets/editor/editor-stamp.png'
    );
    expect(screen.getByAltText(/Burgundy botanical postal decoration/i)).toHaveAttribute(
      'src',
      '/assets/editor/editor-burgundy-sprig.png'
    );
    expect(screen.getByAltText(/Lavender and baby's breath bouquet/i)).toHaveAttribute(
      'src',
      '/assets/editor/editor-lavender-bouquet.png'
    );

    // Typography size and alignment
    fireEvent.click(screen.getByRole('tab', { name: 'Typography' }));
    fireEvent.click(screen.getByRole('button', { name: 'L' }));
    fireEvent.click(screen.getByRole('button', { name: 'Center' }));
    const activeEl = useEditorStore.getState().pages[0].elements[0];
    expect(activeEl.styleConfig.fontSize).toBe('lg');
    expect(activeEl.styleConfig.textAlign).toBe('center');

    // Individual decorative toggles in Paper tab
    fireEvent.click(screen.getByRole('tab', { name: 'Paper' }));
    fireEvent.click(screen.getByLabelText(/Postage Stamp & Postmark/i));
    expect(screen.queryByAltText(/Vintage garden postage stamp/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Botanical Sprigs & Lavender/i));
    expect(screen.queryByAltText(/Lavender and baby's breath bouquet/i)).not.toBeInTheDocument();
  });

  it('supports The Heartseal states: Ready -> Sealed With Love (postal cancellation) -> Reverse Secret Message -> Birthday/Apology variations', async () => {
    renderCreatePage();

    const stampBtn = document.getElementById('heartseal-stamp-button')!;
    const statusBadge = document.getElementById('heartseal-status-badge')!;
    const stampImg = screen.getByAltText(/Ornate burgundy heart vintage postage stamp/i);

    expect(stampImg).toHaveAttribute('src', '/assets/editor/heartseal-stamp.png');
    expect(statusBadge).toHaveTextContent('READY TO SEND');
    expect(stampBtn).toHaveAttribute('data-stage', 'ready');
    expect(stampBtn).toHaveAttribute('data-template-variation', 'birthday');
    expect(document.getElementById('heartseal-cancel-mark')).toBeNull();

    // First activation: Pressed -> Sealed With Love + postal cancellation
    fireEvent.click(stampBtn);
    await waitFor(() => {
      expect(statusBadge).toHaveTextContent('SEALED WITH LOVE');
    });
    expect(stampBtn).toHaveAttribute('data-stage', 'sealed');
    expect(document.getElementById('heartseal-cancel-mark')).toBeInTheDocument();

    // Second activation: Flips to Reverse Side / Secret Message
    fireEvent.click(stampBtn);
    expect(stampBtn).toHaveAttribute('data-stage', 'flipped');
    expect(screen.getByText(/For you, with love/i)).toBeInTheDocument();
    expect(
      screen.getByText(/A little piece of my heart, sent especially to you\./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/AESTHETIC LETTERS · MADE WITH LOVE/i)).toBeInTheDocument();

    // Third activation: Flips back to Sealed front face, and fourth flips back again
    fireEvent.click(stampBtn);
    expect(stampBtn).toHaveAttribute('data-stage', 'sealed');
    fireEvent.click(stampBtn);
    expect(stampBtn).toHaveAttribute('data-stage', 'flipped');
    fireEvent.click(stampBtn);
    expect(stampBtn).toHaveAttribute('data-stage', 'sealed');

    // Switch template to Apology and verify variation updates
    fireEvent.click(screen.getByRole('button', { name: 'A Heartfelt Apology' }));
    expect(stampBtn).toHaveAttribute('data-template-variation', 'apology');
    expect(screen.getByText(/Apology · Gentle Grace/i)).toBeInTheDocument();
  });
});
