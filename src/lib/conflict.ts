import { Conflict, AgentId } from '../types';

export async function detectConflicts(
  researcherOutput: string,
  devilOutput: string
): Promise<Conflict[]> {
  try {
    const response = await fetch('/api/research/conflict', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-groq-key': localStorage.getItem('GROQ_API_KEY') || ''
      },
      body: JSON.stringify({ researcherOutput, devilOutput }),
    });
    const data = await response.json();
    return data.conflicts || [];
  } catch (error) {
    console.error('Conflict detection failed:', error);
    return [];
  }
}

export function highlightConflicts(text: string, conflicts: Conflict[], agentId: AgentId): string {
  let highlighted = text;
  conflicts.forEach((conflict) => {
    const target = agentId === 'researcher' ? conflict.sentenceA : conflict.sentenceB;
    if (target && highlighted.includes(target)) {
      highlighted = highlighted.replace(
        target,
        `<span class="bg-red-100 border-b-2 border-red-500 cursor-help" title="CONFLICT: ${agentId === 'researcher' ? conflict.sentenceB : conflict.sentenceA}">${target}</span>`
      );
    }
  });
  return highlighted;
}
