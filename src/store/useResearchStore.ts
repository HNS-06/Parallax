import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ResearchSession, AgentOutput, Conflict, ResearchDepth, AgentId, FeedEntry, AgentStatus } from '../types';

interface ResearchState {
  currentSession: ResearchSession | null;
  history: ResearchSession[];
  isSearching: boolean;
  feed: FeedEntry[];
  depth: ResearchDepth;
  
  setCurrentSession: (session: ResearchSession | null) => void;
  addSessionToHistory: (session: ResearchSession) => void;
  startNewResearch: (query: string, depth: ResearchDepth) => void;
  updateAgentOutput: (agentId: AgentId, output: Partial<AgentOutput>) => void;
  appendOutput: (agentId: AgentId, chunk: string) => void;
  setSynthesis: (synthesis: string) => void;
  setAllStatus: (status: AgentStatus) => void;
  setConfidence: (agentId: AgentId, score: number) => void;
  setTiming: (agentId: AgentId, ms: number) => void;
  setConflicts: (conflicts: Conflict[]) => void;
  addFeedEntry: (entry: FeedEntry) => void;
  clearFeed: () => void;
  resetOutputs: () => void;
  saveToHistory: () => void;
  toggleStar: (sessionId: string) => void;
  clearHistory: () => void;
  setDepth: (depth: ResearchDepth) => void;
}

export const useResearchStore = create<ResearchState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      history: [],
      isSearching: false,
      feed: [],
      depth: 'deep',
      clearHistory: () => set({ history: [] }),
      setDepth: (depth) => set({ depth }),

      setCurrentSession: (session) => set({ currentSession: session }),
      
      toggleStar: (sessionId) => set((state) => ({
        history: state.history.map((s) => s.id === sessionId ? { ...s, starred: !s.starred } : s)
      })),
      addSessionToHistory: (session) => set((state) => ({ 
        history: [session, ...state.history] 
      })),

      startNewResearch: (query, depth) => set({
        isSearching: true,
        feed: [],
        currentSession: {
          id: Math.random().toString(36).substring(7),
          query,
          depth,
          outputs: [],
          synthesis: '',
          conflicts: [],
          createdAt: Date.now(),
          starred: false,
          tags: []
        }
      }),

      appendOutput: (agentId, chunk) => set((state) => {
        if (!state.currentSession) return state;
        const newOutputs = [...state.currentSession.outputs];
        const idx = newOutputs.findIndex(o => o.agentId === agentId);
        if (idx >= 0) {
          newOutputs[idx] = { ...newOutputs[idx], content: newOutputs[idx].content + chunk };
        } else {
          newOutputs.push({
            agentId,
            content: chunk,
            status: 'thinking',
            confidence: 0,
            sources: [],
            timingMs: 0,
            conflicts: []
          });
        }
        return { currentSession: { ...state.currentSession, outputs: newOutputs } };
      }),

      updateAgentOutput: (agentId, output) => set((state) => {
        if (!state.currentSession) return state;
        const existingOutputIndex = state.currentSession.outputs.findIndex(o => o.agentId === agentId);
        let newOutputs = [...state.currentSession.outputs];
        if (existingOutputIndex >= 0) {
          newOutputs[existingOutputIndex] = { ...newOutputs[existingOutputIndex], ...output };
        } else {
          newOutputs.push({
            agentId,
            content: '',
            status: 'thinking',
            confidence: 0,
            sources: [],
            timingMs: 0,
            conflicts: [],
            ...output
          } as AgentOutput);
        }
        return { currentSession: { ...state.currentSession, outputs: newOutputs } };
      }),

      setSynthesis: (synthesis) => set((state) => ({
        currentSession: state.currentSession ? { ...state.currentSession, synthesis } : null,
        isSearching: false
      })),

      setAllStatus: (status) => set((state) => {
        if (!state.currentSession) return state;
        const newOutputs = state.currentSession.outputs.map(o => ({ ...o, status }));
        return { currentSession: { ...state.currentSession, outputs: newOutputs } };
      }),

      setConfidence: (agentId, confidence) => set((state) => {
        if (!state.currentSession) return state;
        const newOutputs = [...state.currentSession.outputs];
        const idx = newOutputs.findIndex(o => o.agentId === agentId);
        if (idx >= 0) newOutputs[idx].confidence = confidence;
        return { currentSession: { ...state.currentSession, outputs: newOutputs } };
      }),

      setTiming: (agentId, timingMs) => set((state) => {
        if (!state.currentSession) return state;
        const newOutputs = [...state.currentSession.outputs];
        const idx = newOutputs.findIndex(o => o.agentId === agentId);
        if (idx >= 0) newOutputs[idx].timingMs = timingMs;
        return { currentSession: { ...state.currentSession, outputs: newOutputs } };
      }),

      setConflicts: (conflicts) => set((state) => ({
        currentSession: state.currentSession ? { ...state.currentSession, conflicts } : null
      })),

      addFeedEntry: (entry) => set((state) => ({
        feed: [...state.feed, entry].slice(-50)
      })),

      clearFeed: () => set({ feed: [] }),

      resetOutputs: () => set((state) => {
        if (!state.currentSession) return state;
        return { currentSession: { ...state.currentSession, outputs: [], synthesis: '', conflicts: [] } };
      }),

      saveToHistory: () => {
        const { currentSession } = get();
        if (currentSession) {
          set((state) => ({
            history: [currentSession, ...state.history]
          }));
        }
      }
    }),
    {
      name: 'parallax-research-storage',
      partialize: (state) => ({ history: state.history }),
    }
  )
);
