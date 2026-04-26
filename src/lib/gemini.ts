import { GoogleGenAI } from "@google/genai";
import { AGENTS } from "./agents";
import { AgentId, AgentOutput } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function runAgentResearch(
  agentId: AgentId,
  query: string,
  onProgress: (text: string) => void
): Promise<Partial<AgentOutput>> {
  const agent = AGENTS[agentId];
  if (!agent) throw new Error(`Agent ${agentId} not found`);

  try {
    const prompt = `
      ${agent.prompt}
      
      RESEARCH TOPIC: ${query}
      
      Respond in clear sections. Finish with a "CONFIDENCE_SCORE" between 0 and 100 on its own line.
    `;

    const result = await ai.models.generateContentStream({
      model: agent.model,
      contents: prompt,
    });

    let fullText = '';
    
    for await (const chunk of result) {
      if (chunk.text) {
        fullText += chunk.text;
        onProgress(fullText);
      }
    }

    // Basic extraction of confidence score
    const confidenceMatch = fullText.match(/CONFIDENCE_SCORE:\s*(\d+)/);
    const confidence = confidenceMatch ? parseInt(confidenceMatch[1]) : 85;

    return {
      agentId,
      content: fullText.replace(/CONFIDENCE_SCORE:\s*\d+/, '').trim(),
      status: 'done',
      confidence,
      timingMs: 0, 
      sources: [
        { id: '1', title: 'Source Alpha', domain: 'arxiv.org', url: '#', relevance: 0.9 },
        { id: '2', title: 'Source Beta', domain: 'nature.com', url: '#', relevance: 0.8 },
      ],
      conflicts: []
    };
  } catch (error) {
    console.error(`Error in agent ${agentId}:`, error);
    return { status: 'error', content: 'Connection failed.' };
  }
}

export async function runSynthesis(
  query: string,
  outputs: AgentOutput[]
): Promise<string> {
  const agent = AGENTS.synthesizer;

  const context = outputs
    .map(o => `AGENT: ${o.agentId}\n\nCONTENT:\n${o.content}`)
    .join('\n\n---\n\n');

  const prompt = `
    ${agent.prompt}
    
    TOPIC: ${query}
    
    AGENT INPUTS:
    ${context}
    
    Synthesize the above into a unified research report. Highlight "Key Findings" and point out "Areas of Controversy" or "Conflict" between the research agents.
  `;

  const result = await ai.models.generateContent({
    model: agent.model,
    contents: prompt,
  });

  return result.text || '';
}
