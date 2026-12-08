import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseAuthConfigured, supabase } from '../lib/supabase';
import { useEditorStore } from './editor';

export const PENDING_AUTH_INTENT_KEY = 'letters-pending-auth-intent';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
}

export interface PendingAuthIntent {
  action: 'cloud-save' | 'publish';
  returnTo: string;
}

export interface AuthState {
  user: AuthUserSummary | null;
  session: Session | null;
  status: AuthStatus;
  error: string | null;
  isConfigured: boolean;
  isAuthModalOpen: boolean;
  authPromptReason: string | null;
  pendingIntent: PendingAuthIntent | null;

  initialize: () => () => void;
  signInWithGoogle: (intent?: PendingAuthIntent) => Promise<void>;
  signOut: () => Promise<void>;
  openAuthModal: (reason: string, intent?: PendingAuthIntent) => void;
  closeAuthModal: () => void;
  consumePendingIntent: () => PendingAuthIntent | null;
  clearError: () => void;
}

function mapSupabaseUser(user: User | null | undefined): AuthUserSummary | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    typeof meta.full_name === 'string'
      ? meta.full_name
      : typeof meta.name === 'string'
        ? meta.name
        : null;
  const avatarUrl =
    typeof meta.avatar_url === 'string'
      ? meta.avatar_url
      : typeof meta.picture === 'string'
        ? meta.picture
        : null;

  return {
    id: user.id,
    email: user.email ?? '',
    fullName,
    avatarUrl,
  };
}

function readPendingIntent(): PendingAuthIntent | null {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_AUTH_INTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingAuthIntent>;
    if (
      (parsed.action === 'cloud-save' || parsed.action === 'publish') &&
      typeof parsed.returnTo === 'string' &&
      parsed.returnTo.startsWith('/') &&
      !parsed.returnTo.startsWith('//')
    ) {
      return { action: parsed.action, returnTo: parsed.returnTo };
    }
  } catch {
    // Ignore malformed sessionStorage intent
  }
  return null;
}

function savePendingIntent(intent: PendingAuthIntent | null): void {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    if (!intent) {
      window.sessionStorage.removeItem(PENDING_AUTH_INTENT_KEY);
      return;
    }
    window.sessionStorage.setItem(PENDING_AUTH_INTENT_KEY, JSON.stringify(intent));
  } catch {
    // Ignore sessionStorage errors
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  status: isSupabaseAuthConfigured ? 'idle' : 'unauthenticated',
  error: null,
  isConfigured: isSupabaseAuthConfigured,
  isAuthModalOpen: false,
  authPromptReason: null,
  pendingIntent: readPendingIntent(),

  initialize: () => {
    if (!supabase) {
      set({
        user: null,
        session: null,
        status: 'unauthenticated',
        isConfigured: false,
        pendingIntent: readPendingIntent(),
      });
      return () => {};
    }

    set({ status: 'loading', isConfigured: true, pendingIntent: readPendingIntent() });

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          set({
            user: null,
            session: null,
            status: 'unauthenticated',
            error: error.message,
          });
          return;
        }
        const session = data.session ?? null;
        set({
          session,
          user: mapSupabaseUser(session?.user),
          status: session ? 'authenticated' : 'unauthenticated',
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        set({
          user: null,
          session: null,
          status: 'unauthenticated',
          error: err instanceof Error ? err.message : 'Failed to restore authentication session',
        });
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      set({
        session,
        user: mapSupabaseUser(session?.user),
        status: session ? 'authenticated' : 'unauthenticated',
        error: null,
        isAuthModalOpen: session ? false : get().isAuthModalOpen,
      });
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  },

  signInWithGoogle: async (intent) => {
    // Always preserve any active local editor draft before OAuth redirect
    useEditorStore.getState().saveDraftToStorage();

    if (intent) {
      savePendingIntent(intent);
      set({ pendingIntent: intent });
    }

    if (!supabase) {
      set({
        error:
          'Google Sign-In is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable cloud sign-in.',
      });
      return;
    }

    set({ error: null, status: 'loading' });
    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      set({
        status: 'unauthenticated',
        error: error.message,
      });
    }
  },

  signOut: async () => {
    savePendingIntent(null);
    if (!supabase) {
      set({
        user: null,
        session: null,
        status: 'unauthenticated',
        pendingIntent: null,
        error: null,
      });
      return;
    }

    set({ status: 'loading', error: null });
    const { error } = await supabase.auth.signOut();
    if (error) {
      set({
        status: get().session ? 'authenticated' : 'unauthenticated',
        error: error.message,
      });
      return;
    }

    set({
      user: null,
      session: null,
      status: 'unauthenticated',
      pendingIntent: null,
      error: null,
    });
  },

  openAuthModal: (reason, intent) => {
    useEditorStore.getState().saveDraftToStorage();
    if (intent) {
      savePendingIntent(intent);
    }
    set({
      isAuthModalOpen: true,
      authPromptReason: reason,
      pendingIntent: intent ?? get().pendingIntent,
      error: null,
    });
  },

  closeAuthModal: () => set({ isAuthModalOpen: false, authPromptReason: null, error: null }),

  consumePendingIntent: () => {
    const current = get().pendingIntent ?? readPendingIntent();
    savePendingIntent(null);
    set({ pendingIntent: null });
    return current;
  },

  clearError: () => set({ error: null }),
}));
