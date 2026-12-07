import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface UIState {
  isSidebarOpen: boolean;
  isReducedMotion: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setReducedMotion: (enabled: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isSidebarOpen: false,
      isReducedMotion: false,
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setReducedMotion: (enabled) => set({ isReducedMotion: enabled }),
    }),
    {
      name: 'letters-ui-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
