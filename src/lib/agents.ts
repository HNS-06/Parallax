import { Agent, ResearchDepth } from '../types';

export function calculateConfidence(output: string, depth: ResearchDepth): number {
  const wordCount = output.split(' ').length;
  const hasCitations = (output.match(/\[SRC/g) || []).length;
  const hasNumbers = (output.match(/\d+%|\d+\.\d+/g) || []).length;
  const depthMultiplier = { quick: 0.7, deep: 1.0, exhaustive: 1.2 };
  
  const base = Math.min(wordCount / 300, 1) * 60;
  const citationBonus = Math.min(hasCitations * 8, 20);
  const dataBonus = Math.min(hasNumbers * 3, 20);
  
  return Math.min(Math.round((base + citationBonus + dataBonus) * depthMultiplier[depth]), 98);
}

export const AGENTS: Record<string, Agent> = {
  researcher: {
    id: 'researcher',
    name: 'Researcher',
    codename: 'AGENT 01 // RESEARCHER',
    color: '#FFD60A',
    bgColor: '#FAEEDA',
    model: 'gemini-2.0-flash',
    maxTokens: 1024,
    prompt: "You are a deep research agent. Given a query, provide comprehensive, factual research with specific data points, statistics, and examples. Format key claims as bullet points. Be thorough and cite reasoning.",
  },
  devil: {
    id: 'devil',
    name: "Devil's Advocate",
    codename: "AGENT 02 // DEVIL'S ADVOCATE",
    color: '#FF4D6D',
    bgColor: '#FAECE7',
    model: 'gemini-2.0-flash',
    maxTokens: 1024,
    prompt: "You are a critical thinking agent. Given a query, challenge mainstream assumptions, present counterarguments, identify risks, and surface what others miss. Be intellectually rigorous, not contrarian for its own sake.",
  },
  factcheck: {
    id: 'factcheck',
    name: 'Fact Checker',
    codename: 'AGENT 03 // FACT CHECKER',
    color: '#00F5D4',
    bgColor: '#E1F5EE',
    model: 'gemini-1.5-flash',
    maxTokens: 768,
    prompt: "You are a verification agent. Analyze claims about the query. Identify what is well-established, what is contested, and what is likely false. Rate confidence as HIGH/MEDIUM/LOW for each claim.",
  },
  synthesizer: {
    id: 'synthesizer',
    name: 'Synthesizer',
    codename: 'AGENT 04 // SYNTHESIZER',
    color: '#BF5AF2',
    bgColor: '#EEEDFE',
    model: 'gemini-2.0-flash',
    maxTokens: 1536,
    prompt: "You are a synthesis agent. You receive outputs from a Researcher, a Devil's Advocate, and a Fact Checker. Your job is to produce a unified, balanced final answer that resolves conflicts and highlights key findings.",
  },
};
