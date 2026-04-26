import { useCallback } from 'react';
import { useResearchStore } from '../store/useResearchStore';
import { streamAgent, streamSynthesis } from '../lib/stream';
import { detectConflicts } from '../lib/conflict';
import { AgentId, ResearchDepth } from '../types';
import { calculateConfidence } from '../lib/agents';
import { toast } from '../store/useToastStore';

export function useResearch() {
  const store = useResearchStore();

  const runAgent = async (agentId: AgentId, query: string, depth: ResearchDepth) => {
    store.updateAgentOutput(agentId, { status: 'thinking', content: '', confidence: 0 });
    store.addFeedEntry({
      id: Math.random().toString(36),
      timestamp: Date.now(),
      agentId,
      type: 'thought',
      message: `Agent ${agentId.toUpperCase()} analyzing: "${query.substring(0, 30)}…"`,
    });

    return new Promise<string>((resolve, reject) => {
      streamAgent(
        agentId,
        query,
        depth,
        (chunk) => {
          store.appendOutput(agentId, chunk);
        },
        (fullText, timingMs) => {
          const confidence = calculateConfidence(fullText, depth);
          store.updateAgentOutput(agentId, { status: 'done', content: fullText, timingMs, confidence });
          store.addFeedEntry({
            id: Math.random().toString(36),
            timestamp: Date.now(),
            agentId,
            type: 'complete',
            message: `Extraction complete. Latency: ${timingMs}ms. Confidence: ${confidence}%`,
          });
          resolve(fullText);
        },
        (error) => {
          store.updateAgentOutput(agentId, { status: 'error' });
          store.addFeedEntry({
            id: Math.random().toString(36),
            timestamp: Date.now(),
            agentId,
            type: 'conflict',
            message: `CRITICAL ERROR: Intelligence extraction aborted.`,
          });
          reject(error);
        }
      );
    });
  };

  const runResearch = useCallback(async (query: string, depth: ResearchDepth) => {
    if (!localStorage.getItem('GROQ_API_KEY')) {
      toast.error('No API key found. Go to Settings → API Configuration.', 'Auth Required');
      return;
    }

    store.startNewResearch(query, depth);
    store.resetOutputs();

    toast.info(`Deploying 3 agents on "${query.substring(0, 35)}…"`, 'Research Started');

    try {
      // 1. Run all 3 primary agents in PARALLEL
      const results = await Promise.allSettled([
        runAgent('researcher', query, depth),
        runAgent('devil',      query, depth),
        runAgent('factcheck',  query, depth),
      ]);

      const researcherOutput = results[0].status === 'fulfilled' ? results[0].value : '';
      const devilOutput      = results[1].status === 'fulfilled' ? results[1].value : '';
      const factcheckOutput  = results[2].status === 'fulfilled' ? results[2].value : '';

      const failedAgents = results.filter(r => r.status === 'rejected').length;
      if (failedAgents > 0) {
        toast.warning(`${failedAgents} agent(s) failed — synthesis may be incomplete.`, 'Partial Results');
      }

      // 2. Conflict detection
      if (researcherOutput && devilOutput) {
        store.addFeedEntry({
          id: Math.random().toString(36),
          timestamp: Date.now(),
          agentId: 'synthesizer',
          type: 'thought',
          message: 'Initiating logical conflict resolution between RESEARCHER and DEVIL_ADVOCATE…',
        });
        const conflicts = await detectConflicts(researcherOutput, devilOutput);
        store.setConflicts(conflicts);

        if (conflicts.length > 0) {
          store.addFeedEntry({
            id: Math.random().toString(36),
            timestamp: Date.now(),
            agentId: 'devil',
            type: 'conflict',
            message: `ALERT: ${conflicts.length} logic conflict(s) identified. Resolving via synthesis matrix.`,
          });
          toast.warning(`${conflicts.length} logic conflict(s) detected between agents.`, 'Conflicts Found');
        }
      }

      // 3. Synthesizer
      store.updateAgentOutput('synthesizer', { status: 'thinking', content: '' });
      store.addFeedEntry({
        id: Math.random().toString(36),
        timestamp: Date.now(),
        agentId: 'synthesizer',
        type: 'thought',
        message: 'Final synthesis in progress. Merging all intelligence vectors…',
      });

      await new Promise<void>((resolve) => {
        streamSynthesis(
          query,
          researcherOutput,
          devilOutput,
          factcheckOutput,
          (chunk) => {
            store.appendOutput('synthesizer', chunk);
          },
          (fullText) => {
            store.updateAgentOutput('synthesizer', { status: 'done', content: fullText, confidence: 100 });
            store.setSynthesis(fullText);
            resolve();
          }
        );
      });

      // 4. Save to history
      store.saveToHistory();
      toast.success('Research complete. Synthesis ready.', 'Done');

    } catch (error) {
      console.error('Research pipeline failed:', error);
      toast.error('Research pipeline failed. Check your API key and try again.', 'Error');
    }
  }, [store]);

  return { runResearch, ...store };
}
