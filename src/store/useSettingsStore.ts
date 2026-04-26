import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  agentConcurrency: boolean;
  logicValidation: boolean;
  highPollingRate: boolean;
  
  microAnimations: boolean;
  feedAutoScroll: boolean;
  halftoneBackground: boolean;
  
  agentsEnabled: Record<string, boolean>;
  autoFactCheck: Record<string, boolean>;
  showReasoningChain: Record<string, boolean>;
  maxTokens: Record<string, number>;

  setGlobalToggle: (key: 'agentConcurrency' | 'logicValidation' | 'highPollingRate' | 'microAnimations' | 'feedAutoScroll' | 'halftoneBackground', value: boolean) => void;
  setAgentToggle: (agentId: string, key: 'agentsEnabled' | 'autoFactCheck' | 'showReasoningChain', value: boolean) => void;
  setAgentTokens: (agentId: string, tokens: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      agentConcurrency: true,
      logicValidation: true,
      highPollingRate: true,
      
      microAnimations: true,
      feedAutoScroll: true,
      halftoneBackground: true,
      
      agentsEnabled: { researcher: true, devil: true, factcheck: true },
      autoFactCheck: { researcher: true, devil: false, factcheck: true },
      showReasoningChain: { researcher: true, devil: true, factcheck: true },
      maxTokens: { researcher: 1024, devil: 1024, factcheck: 1024 },

      setGlobalToggle: (key, value) => set({ [key]: value }),
      setAgentToggle: (agentId, key, value) => set((state) => ({
        [key]: { ...state[key], [agentId]: value }
      })),
      setAgentTokens: (agentId, tokens) => set((state) => ({
        maxTokens: { ...state.maxTokens, [agentId]: tokens }
      })),
    }),
    {
      name: 'parallax-settings-storage',
    }
  )
);
