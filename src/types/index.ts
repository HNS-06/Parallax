export type AgentId = 'researcher' | 'devil' | 'factcheck' | 'synthesizer';
export type AgentStatus = 'standby' | 'thinking' | 'done' | 'error';
export type ResearchDepth = 'quick' | 'deep' | 'exhaustive';

export interface Agent {
  id: AgentId;
  name: string;
  codename: string;
  color: string;
  bgColor: string;
  model: string;
  maxTokens: number;
  prompt: string;
}

export interface Source {
  id: string;
  domain: string;
  url: string;
  relevance: number;
  title: string;
}

export interface Conflict {
  agentA: AgentId;
  agentB: AgentId;
  sentenceA: string;
  sentenceB: string;
  severity: 'low' | 'medium' | 'high';
  topic?: string;
}

export interface AgentOutput {
  agentId: AgentId;
  content: string;
  status: AgentStatus;
  confidence: number;
  sources: Source[];
  timingMs: number;
  conflicts: Conflict[];
}

export interface ResearchSession {
  id: string;
  query: string;
  depth: ResearchDepth;
  outputs: AgentOutput[];
  synthesis: string;
  conflicts: Conflict[];
  createdAt: number;
  starred: boolean;
  tags: string[];
}

export interface FeedEntry {
  id: string;
  timestamp: number;
  agentId: AgentId;
  type: 'thought' | 'action' | 'conflict' | 'complete';
  message: string;
}
