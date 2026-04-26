import { create } from 'zustand';

export type Screen = 'research' | 'history' | 'feed' | 'neural' | 'vault' | 'settings';

interface UIState {
  activeScreen: Screen;
  isSidebarOpen: boolean;
  activeAgentId: string | null;
  selectedAgentId: string | null;
  isOnboarded: boolean;
  isExportModalOpen: boolean;
  
  setActiveScreen: (screen: Screen) => void;
  toggleSidebar: () => void;
  setActiveAgent: (agentId: string | null) => void;
  setSelectedAgentId: (agentId: string | null) => void;
  setOnboarded: (val: boolean) => void;
  setExportModalOpen: (val: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeScreen: 'research',
  isSidebarOpen: window.innerWidth > 768,
  activeAgentId: null,
  selectedAgentId: null,
  isOnboarded: !!localStorage.getItem('GROQ_API_KEY'),
  isExportModalOpen: false,

  setActiveScreen: (screen) => set({ activeScreen: screen, selectedAgentId: null }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setActiveAgent: (agentId) => set({ activeAgentId: agentId }),
  setSelectedAgentId: (agentId) => set({ selectedAgentId: agentId }),
  setOnboarded: (val) => set({ isOnboarded: val }),
  setExportModalOpen: (val) => set({ isExportModalOpen: val }),
}));
