import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Layout from '../components/layout/Layout';
import CreatePage from '../pages/Create';
import GalleryPage from '../pages/Gallery';
import HomePage from '../pages/Home';
import LoginPage from '../pages/Login';
import { useAuthStore } from '../stores/auth';
import { useEditorStore } from '../stores/editor';
import { useUIStore } from '../stores/ui';

function renderWithLayout(initialEntry = '/gallery') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="create" element={<CreatePage />} />
            <Route path="login" element={<LoginPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Navbar & Template Gallery Integration', () => {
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

  it('renders shared Stitch Navbar with Home, Gallery, Create, and Sign In links and active route state', () => {
    renderWithLayout('/gallery');

    const nav = screen.getByRole('navigation', {
      name: /LoveLet primary navigation/i,
    });
    expect(nav).toBeInTheDocument();
    expect(screen.getByAltText('LoveLet')).toBeInTheDocument();
    expect(screen.getAllByText('A little love, in every letter.').length).toBeGreaterThanOrEqual(1);

    const homeLink = screen.getByRole('link', { name: /^Home$/i });
    const galleryLink = screen.getByRole('link', { name: /^Gallery$/i });
    const createLink = screen.getByRole('link', { name: /^Create$/i });
    const myLettersLink = screen.getByRole('link', { name: /^My Letters$/i });
    const signInLink = screen.getByRole('link', { name: /^Sign In$/i });

    expect(homeLink).toHaveAttribute('href', '/');
    expect(galleryLink).toHaveAttribute('href', '/gallery');
    expect(galleryLink).toHaveAttribute('aria-current', 'page');
    expect(createLink).toHaveAttribute('href', '/create');
    expect(myLettersLink).toHaveAttribute('href', '/dashboard');
    expect(signInLink).toHaveAttribute('href', '/login');
    expect(homeLink).not.toHaveAttribute('aria-current');
  });

  it('shows authenticated user badge, My Letters link, and Sign Out button when signed in', () => {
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
      renderWithLayout('/');

      expect(screen.getByRole('link', { name: /^My Letters$/i })).toHaveAttribute('href', '/dashboard');
      expect(screen.getByText('Clara Vance')).toBeInTheDocument();

      const signOutBtn = screen.getByRole('button', { name: /Sign Out/i });
      fireEvent.click(signOutBtn);
      expect(useAuthStore.getState().status).toBe('unauthenticated');
    } finally {
      useAuthStore.setState({ initialize: originalInitialize });
    }
  });

  it('toggles mobile navigation drawer and navigates cleanly', () => {
    renderWithLayout('/');

    const toggle = screen.getByRole('button', { name: /Toggle navigation menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('mobile-primary-nav')).toBeInTheDocument();

    const mobileGalleryBtn = screen.getAllByRole('button', { name: /Gallery/i })[0];
    fireEvent.click(mobileGalleryBtn);

    expect(screen.getByRole('heading', { name: /Template Gallery/i })).toBeInTheDocument();
  });

  it('renders both Birthday Surprise and A Heartfelt Apology cards with supplied sticker assets', () => {
    renderWithLayout('/gallery');

    expect(screen.getByRole('heading', { name: 'Template Gallery' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Birthday Surprise' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A Heartfelt Apology' })).toBeInTheDocument();

    const birthdayCard = screen.getByRole('link', { name: /Choose the Birthday Surprise template/i });
    const apologyCard = screen.getByRole('link', {
      name: /Choose the A Heartfelt Apology template/i,
    });

    expect(birthdayCard).toHaveAttribute('href', '/create?template=birthday');
    expect(apologyCard).toHaveAttribute('href', '/create?template=apology');

    const tulipImg = screen.getByAltText(/Watercolor pink tulip bouquet/i);
    const hamsterImg = screen.getByAltText(/Watercolor hamster holding paws/i);
    expect(tulipImg).toHaveAttribute('src', '/assets/templates/birthday-tulips-sticker.png');
    expect(hamsterImg).toHaveAttribute('src', '/assets/templates/apology-hamster-sticker.png');

    const birthdayBg = screen.getByTestId('card-background-birthday');
    const apologyBg = screen.getByTestId('card-background-apology');
    expect(birthdayBg).toHaveStyle({
      backgroundImage: 'url("/assets/backgrounds/birthday-parchment-background.png")',
    });
    expect(apologyBg).toHaveStyle({
      backgroundImage: 'url("/assets/backgrounds/sage-botanical-background.png")',
    });
  });

  it('navigates from A Heartfelt Apology card to /create?template=apology and hydrates apology defaults', () => {
    renderWithLayout('/gallery');

    fireEvent.click(
      screen.getByRole('link', { name: /Choose the A Heartfelt Apology template/i })
    );

    expect(useEditorStore.getState().templateId).toBe('apology');
    expect(useEditorStore.getState().envelopeConfig.waxSealColor).toBe('#2D5A27');
    expect(screen.getByRole('heading', { name: /Compose Your Letter/i })).toBeInTheDocument();
  });

  it('navigates from Birthday Surprise card to /create?template=birthday and hydrates birthday defaults', () => {
    useEditorStore.getState().resetDraft('apology');
    renderWithLayout('/gallery');

    fireEvent.click(
      screen.getByRole('link', { name: /Choose the Birthday Surprise template/i })
    );

    expect(useEditorStore.getState().templateId).toBe('birthday');
    expect(useEditorStore.getState().envelopeConfig.waxSealColor).toBe('#FF3EA5');
    expect(screen.getByRole('heading', { name: /Compose Your Letter/i })).toBeInTheDocument();
  });

  it('opens user profile dropdown and notifications popover in Header when authenticated', () => {
    const originalInitialize = useAuthStore.getState().initialize;
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'ayush@example.com',
        fullName: 'Ayush Rawat',
        avatarUrl: null,
      },
      session: { access_token: 'mock-token' } as never,
      status: 'authenticated',
      isConfigured: true,
      initialize: () => () => {},
    });

    try {
      renderWithLayout('/create');

      const profileTrigger = screen.getByRole('button', { name: /Ayush Rawat/i });
      fireEvent.click(profileTrigger);
      expect(document.getElementById('user-profile-dropdown')).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: /Sign out of Keepsake Box/i })).toBeInTheDocument();

      const notifBtn = screen.getByRole('button', { name: /Notifications/i });
      fireEvent.click(notifBtn);
      expect(document.getElementById('user-profile-dropdown')).not.toBeInTheDocument();
      expect(screen.getByRole('region', { name: /Studio notifications/i })).toBeInTheDocument();
    } finally {
      useAuthStore.setState({ initialize: originalInitialize });
    }
  });

  it('renders the new vintage stationery Homepage with single Browse Templates CTA, 4 feature items, and closing quote', () => {
    renderWithLayout('/');

    expect(screen.getByText('ROMANTIC • WHIMSICAL • PREMIUM')).toBeInTheDocument();
    expect(screen.getByText('Create moments')).toBeInTheDocument();
    expect(screen.getByText('last forever.')).toBeInTheDocument();
    expect(screen.getByText('Beautiful Templates')).toBeInTheDocument();
    expect(screen.getByText('Personalized Design')).toBeInTheDocument();
    expect(screen.getByText('Shareable Letters')).toBeInTheDocument();
    expect(screen.getByText('Surprise Animations')).toBeInTheDocument();
    expect(screen.getByText(/My dearest,/i)).toBeInTheDocument();

    // Only one primary hero CTA (no Create a Letter button in hero)
    expect(screen.queryByRole('button', { name: /Create a Letter/i })).not.toBeInTheDocument();
    const browseBtn = screen.getByRole('button', { name: /Browse Templates/i });
    fireEvent.click(browseBtn);
    expect(screen.getByRole('heading', { name: 'Template Gallery' })).toBeInTheDocument();
  });

  it('supports interactive Homepage wax seal and respects reduced-motion across Home and Gallery', () => {
    const { rerender } = renderWithLayout('/');

    const heroSeal = screen.getByRole('button', {
      name: /LoveLet burgundy wax seal emblem/i,
    });
    expect(heroSeal).toHaveClass('wax-seal-idle');
    fireEvent.click(heroSeal);
    expect(heroSeal).toBeInTheDocument();

    useUIStore.getState().setReducedMotion(true);
    try {
      rerender(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="gallery" element={<GalleryPage />} />
              <Route path="create" element={<CreatePage />} />
              <Route path="login" element={<LoginPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(
        screen.getByRole('button', { name: /LoveLet burgundy wax seal emblem/i })
      ).not.toHaveClass('wax-seal-idle');
      expect(screen.getByRole('button', { name: /Browse Templates/i })).toBeEnabled();
    } finally {
      useUIStore.getState().setReducedMotion(false);
    }
  });
});
