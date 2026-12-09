import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface UIState {
  isSidebarOpen: boolean;
  isReducedMotion: boolean;
  createNavigationCount: number;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setReducedMotion: (enabled: boolean) => void;
  triggerCreateNavigationWarning: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isSidebarOpen: false,
      isReducedMotion: false,
      createNavigationCount: 0,
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setReducedMotion: (enabled) => set({ isReducedMotion: enabled }),
      triggerCreateNavigationWarning: () =>
        set((state) => ({ createNavigationCount: state.createNavigationCount + 1 })),
    }),
    {
      name: 'letters-ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        isSidebarOpen: state.isSidebarOpen,
        isReducedMotion: state.isReducedMotion,
      }),
    }
  )
);
