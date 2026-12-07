import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import AuthModal from '../components/auth/AuthModal';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import CreatePage from '../pages/Create';
import DashboardPage from '../pages/Dashboard';
import LoginPage from '../pages/Login';
import { useAuthStore } from '../stores/auth';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../stores/editor';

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
    cleanup();
  });

  it('allows an unauthenticated guest to open /create and edit locally', () => {
    render(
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
    render(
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
    render(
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

    render(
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
    render(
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

    fireEvent.change(screen.getByLabelText(/Message on current page/i), {
      target: { value: 'Ready to publish later.' },
    });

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
});
