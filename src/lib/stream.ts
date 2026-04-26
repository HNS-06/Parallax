import { AgentId, ResearchDepth } from '../types';

export async function streamAgent(
  agentId: AgentId,
  query: string,
  depth: ResearchDepth,
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string, timingMs: number) => void,
  onError: (error: Error) => void
): Promise<void> {
  const startTime = performance.now();
  try {
    const response = await fetch(`/api/research/${agentId}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-groq-key': localStorage.getItem('GROQ_API_KEY') || ''
      },
      body: JSON.stringify({ query, depth }),
    });

    if (!response.ok) throw new Error('Research failed');
    
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    
    while (true) {
      const { done, value } = await reader!.read() || { done: true, value: undefined };
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;
      onChunk(chunk);
    }
    
    const timingMs = Math.round(performance.now() - startTime);
    onComplete(fullText, timingMs);
  } catch (error) {
    onError(error as Error);
  }
}

export async function streamSynthesis(
  query: string,
  researcherOutput: string,
  devilOutput: string,
  factcheckOutput: string,
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<void> {
  try {
    const response = await fetch('/api/research/synthesize', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-groq-key': localStorage.getItem('GROQ_API_KEY') || ''
      },
      body: JSON.stringify({ query, researcherOutput, devilOutput, factcheckOutput }),
    });

    if (!response.ok) throw new Error('Synthesis failed');
    
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    
    while (true) {
      const { done, value } = await reader!.read() || { done: true, value: undefined };
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;
      onChunk(chunk);
    }
    
    onComplete(fullText);
  } catch (error) {
    console.error(error);
  }
}
