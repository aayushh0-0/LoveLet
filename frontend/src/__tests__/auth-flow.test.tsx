import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lettersApi } from '../lib/api';
import AuthModal from '../components/auth/AuthModal';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import Header from '../components/layout/Header';
import GalleryPage from '../pages/Gallery';
import CreatePage from '../pages/Create';
import DashboardPage from '../pages/Dashboard';
import LoginPage from '../pages/Login';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../stores/editor';
import { useUIStore } from '../stores/ui';

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('Phase 2 Frontend Auth & Guest Editing Flows', () => {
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
    vi.restoreAllMocks();
    cleanup();
  });

  it('allows an unauthenticated guest to open /create and edit locally', () => {
    renderWithQuery(
      <MemoryRouter initialEntries={['/create']}>
        <Routes>
          <Route path="/create" element={<CreatePage />} />
        </Routes>
      </MemoryRouter>
    );

    const recipientInput = screen.getByLabelText(/Recipient Name/i);
    const titleInput = screen.getByLabelText(/Letter Title/i);
    const messageInput = screen.getByLabelText(/Message on current page/i);

    fireEvent.change(recipientInput, { target: { value: 'Elena' } });
    fireEvent.change(titleInput, { target: { value: 'Happy Birthday' } });
    fireEvent.change(messageInput, { target: { value: 'Wishing you joy all year.' } });

    expect(useEditorStore.getState().recipientName).toBe('Elena');
    expect(useEditorStore.getState().title).toBe('Happy Birthday');
    expect(document.getElementById('preview-body')).toHaveTextContent(
      'Wishing you joy all year.'
    );
  });

  it('blocks unauthenticated guests from /dashboard and redirects to /login', () => {
    renderWithQuery(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText(/Your Cloud Dashboard Is Ready/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Sign in to Your Keepsake Box/i)).toBeInTheDocument();
  });

  it('preserves local draft and opens Google Sign-In prompt when guest clicks Save to Cloud', () => {
    renderWithQuery(
      <MemoryRouter initialEntries={['/create']}>
        <Routes>
          <Route
            path="/create"
            element={
              <>
                <CreatePage />
                <AuthModal />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Recipient Name/i), {
      target: { value: 'Sam' },
    });
    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'Preserved guest draft.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Save to Cloud/i }));

    expect(useAuthStore.getState().isAuthModalOpen).toBe(true);
    expect(useAuthStore.getState().pendingIntent).toEqual({
      action: 'cloud-save',
      returnTo: '/create',
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeInTheDocument();

    const stored = window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY);
    expect(stored).toContain('Preserved guest draft.');
    expect(stored).toContain('Sam');
  });

  it('renders protected /dashboard when user session is authenticated and supports signOut', async () => {
    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'elena@example.com',
        fullName: 'Elena Vance',
        avatarUrl: null,
      },
      session: { access_token: 'mock-token' } as never,
      status: 'authenticated',
      isConfigured: true,
    });

    renderWithQuery(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Elena Vance's Letters/i)).toBeInTheDocument();
    expect(screen.getByText('elena@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sign Out/i }));
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('triggers Publish Letter auth gate for guests without losing local draft', () => {
    renderWithQuery(
      <MemoryRouter initialEntries={['/create']}>
        <Routes>
          <Route
            path="/create"
            element={
              <>
                <CreatePage />
                <AuthModal />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'Ready to publish later.' },
    });

    fireEvent.click(screen.getByRole('tab', { name: /Seal & Send/i }));
    fireEvent.click(screen.getByRole('button', { name: /Publish Letter/i }));

    expect(useAuthStore.getState().isAuthModalOpen).toBe(true);
    expect(useAuthStore.getState().pendingIntent).toEqual({
      action: 'publish',
      returnTo: '/create',
    });
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain(
      'Ready to publish later.'
    );
  });

  it('renders vintage envelope Sign In page with navbar, letter copy, Google CTA, local draft link, loading and error states', () => {
    useAuthStore.setState({
      isConfigured: true,
      status: 'loading',
      error: 'OAuth sign-in failed. Please try again.',
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.getByRole('navigation', { name: /Aesthetic Letters primary navigation/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Sign In to Your Keepsake Box/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Use Google Sign-In to save drafts to the cloud, open your letter dashboard, and publish shareable letters\./i
      )
    ).toBeInTheDocument();

    const googleButton = screen.getByRole('button', { name: /Connecting to Google\.\.\./i });
    expect(googleButton).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'OAuth sign-in failed. Please try again.'
    );
    expect(
      screen.getByRole('link', {
        name: /Continue drafting locally on \/create without signing in/i,
      })
    ).toHaveAttribute('href', '/create');

    const sealBtn = screen.getByRole('button', {
      name: /Burgundy wax seal with gold feather emblem/i,
    });
    expect(sealBtn).toHaveClass('wax-seal-idle');
    fireEvent.click(sealBtn);
    expect(sealBtn).toBeInTheDocument();
  });

  it('respects reduced-motion preference on the Sign In page without breaking controls', () => {
    useUIStore.getState().setReducedMotion(true);
    useAuthStore.setState({ isConfigured: true, status: 'unauthenticated', error: null });

    try {
      const { container } = render(
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      );

      expect(container.querySelector('.signin-petal-drift')).not.toBeInTheDocument();
      const sealBtn = screen.getByRole('button', {
        name: /Burgundy wax seal with gold feather emblem/i,
      });
      expect(sealBtn).not.toHaveClass('wax-seal-idle');
      expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeEnabled();
    } finally {
      useUIStore.getState().setReducedMotion(false);
    }
  });

  it('opens the guest warning on EVERY unauthenticated Create navigation click until signed in', async () => {
    renderWithQuery(
      <MemoryRouter initialEntries={['/gallery']}>
        <Header />
        <Routes>
          <Route path="/gallery" element={<GalleryPage />} />
          <Route
            path="/create"
            element={
              <>
                <CreatePage />
                <AuthModal />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    // 1. Navigate from Gallery -> Create via header Create link
    const desktopCreateLink = screen.getAllByRole('link', { name: /^Create$/i })[0];
    fireEvent.click(desktopCreateLink);

    expect(
      screen.getByRole('heading', { name: /A Little Note Before You Begin/i })
    ).toBeInTheDocument();

    // 2. Continue Without Signing In closes warning without persisting suppression, and active drafting works
    fireEvent.click(screen.getByRole('button', { name: /^Continue Without Signing In$/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
      ).not.toBeInTheDocument();
    });

    // Normal editor rerenders must NOT interrupt the guest session
    fireEvent.change(screen.getByLabelText(/Your Message/i), {
      target: { value: 'Typing smoothly without interruptions.' },
    });
    expect(
      screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
    ).not.toBeInTheDocument();

    // 3. Clicking active Create nav item again while already on /create shows warning again
    fireEvent.click(screen.getAllByRole('link', { name: /^Create$/i })[0]);
    expect(
      screen.getByRole('heading', { name: /A Little Note Before You Begin/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Continue Without Signing In$/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
      ).not.toBeInTheDocument();
    });

    // 4. Leave /create to Gallery and return via Create -> warning appears again
    fireEvent.click(screen.getAllByRole('link', { name: /^Gallery$/i })[0]);
    expect(
      screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /^Create$/i })[0]);
    expect(
      screen.getByRole('heading', { name: /A Little Note Before You Begin/i })
    ).toBeInTheDocument();

    // 5. Authenticate -> warning disappears and subsequent Create clicks open directly
    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'elena@example.com',
        fullName: 'Elena Vance',
        avatarUrl: null,
      },
      session: { access_token: 'mock-token' } as never,
      status: 'authenticated',
      isConfigured: true,
    });

    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
      ).not.toBeInTheDocument();
    });
    fireEvent.click(screen.getAllByRole('link', { name: /^Create$/i })[0]);
    expect(
      screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
    ).not.toBeInTheDocument();
  });

  it('opens the compact Vintage Envelope Sign-In modal from guest warning, preserves draft, and closes on Escape', async () => {
    const signInSpy = vi.fn().mockResolvedValue(undefined);
    useAuthStore.setState({
      isConfigured: true,
      status: 'unauthenticated',
      signInWithGoogle: signInSpy,
    });
    useEditorStore.getState().updatePrimaryMessage('My cherished note');
    useEditorStore.getState().saveDraftToStorage();

    renderWithQuery(
      <MemoryRouter initialEntries={['/create']}>
        <Routes>
          <Route
            path="/create"
            element={
              <>
                <CreatePage />
                <AuthModal />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Sign In & Keep My Letters Safe/i }));

    expect(useAuthStore.getState().isAuthModalOpen).toBe(true);
    expect(useAuthStore.getState().pendingIntent).toEqual({
      action: 'cloud-save',
      returnTo: '/create',
    });
    expect(document.getElementById('compact-signin-modal')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Sign In to Your Keepsake Box/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /Continue drafting locally on \/create without signing in/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/i }));
    expect(signInSpy).toHaveBeenCalledWith({
      action: 'cloud-save',
      returnTo: '/create',
    });

    // Escape closes the modal while preserving the guest draft
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(useAuthStore.getState().isAuthModalOpen).toBe(false);
    });
    expect(useEditorStore.getState().pages[0].elements[0].content.text).toBe('My cherished note');
  });

  it('never displays the guest warning modal to authenticated users on /create', () => {
    vi.spyOn(lettersApi, 'list').mockResolvedValue([]);
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'elena@example.com',
        fullName: 'Elena Vance',
        avatarUrl: null,
      },
      session: { access_token: 'mock-token' } as never,
      status: 'authenticated',
      isConfigured: true,
    });

    renderWithQuery(
      <MemoryRouter initialEntries={['/create']}>
        <Routes>
          <Route
            path="/create"
            element={
              <>
                <CreatePage />
                <AuthModal />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.queryByRole('heading', { name: /A Little Note Before You Begin/i })
    ).not.toBeInTheDocument();
    expect(document.getElementById('compact-signin-modal')).not.toBeInTheDocument();
  });
});
