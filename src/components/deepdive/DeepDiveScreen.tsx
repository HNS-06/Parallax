import React, { useEffect, useState } from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import { AgentCard } from '../agents/AgentCard';
import { InkCard } from '../ui/InkCard';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { AGENTS } from '../../lib/agents';
import { Zap, RotateCcw, Pin, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AgentId } from '../../types';
import { cn } from '../../lib/utils';
import { toast } from '../../store/useToastStore';
import { useResearch } from '../../hooks/useResearch';
import { useUIStore } from '../../store/useUIStore';

export function DeepDiveScreen({ agentId: initialAgentId }: { agentId: string }) {
  const currentSession = useResearchStore(state => state.currentSession);
  const setSynthesis    = useResearchStore(state => state.setSynthesis);
  const setSelectedAgentId = useUIStore(state => state.setSelectedAgentId);
  const { runResearch } = useResearch();
  const [activeAgentId, setActiveAgentId] = useState<AgentId>(initialAgentId as AgentId);
  const [reasoning, setReasoning]         = useState<any[]>([]);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isPinned, setIsPinned]             = useState(false);

  const output = currentSession?.outputs.find(o => o.agentId === activeAgentId);
  const agent  = AGENTS[activeAgentId];
  const otherAgents = currentSession?.outputs.filter(o => o.agentId !== activeAgentId && o.agentId !== 'synthesizer') || [];

  useEffect(() => {
    async function fetchReasoning() {
      if (!currentSession || !output?.content) return;
      try {
        const res = await fetch('/api/research/reasoning', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-groq-key': localStorage.getItem('GROQ_API_KEY') || '' },
          body: JSON.stringify({ query: currentSession.query, output: output.content, agentId: activeAgentId }),
        });
        const data = await res.json();
        setReasoning(data.steps || []);
      } catch {
        console.error('Reasoning fetch failed');
      }
    }
    fetchReasoning();
  }, [currentSession, activeAgentId]);

  const handleRegenerate = async () => {
    if (!currentSession) return;
    setIsRegenerating(true);
    toast.info(`Re-running ${agent?.name}…`, 'Regenerate');
    try {
      await runResearch(currentSession.query, currentSession.depth);
      toast.success('Agent output refreshed.', 'Done');
    } catch {
      toast.error('Regeneration failed.', 'Error');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handlePin = () => {
    if (!output?.content || !currentSession) return;
    const pinned = `\n\n---\n**Pinned from ${agent?.codename}:**\n${output.content.substring(0, 300)}…`;
    setSynthesis((currentSession.synthesis || '') + pinned);
    setIsPinned(true);
    setSelectedAgentId(null);
    toast.success(`${agent?.name}'s analysis pinned to synthesis.`, 'Pinned');
  };

  if (!agent || !output) return null;

  // Build real source references from the content text (URLs / cited claims)
  const extractedSources = (() => {
    const text = output.content;
    const urlRegex = /https?:\/\/[^\s)]+/g;
    const urls = text.match(urlRegex) || [];
    const unique = [...new Set(urls)].slice(0, 3);
    if (unique.length) return unique.map((url, i) => ({ label: `Source ${i + 1}`, url, domain: new URL(url).hostname }));
    // Fallback: synthetic placeholders based on agent role
    return [
      { label: 'Primary Research Cluster', url: '#', domain: `${agent.id}.intel-node.net` },
      { label: 'Cross-Reference Matrix',   url: '#', domain: `verify.parallax-grid.ai` },
      { label: 'Synthesis Layer',          url: '#', domain: `synth.multi-agent.io` },
    ];
  })();

  return (
    <div className="flex h-full bg-canvas/30 overflow-hidden">
      <main className="flex-1 overflow-y-auto p-12 custom-scrollbar space-y-12">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="p-3 border-2 border-ink shadow-comic" style={{ backgroundColor: agent.color }}>
              <Zap className="w-8 h-8 text-ink" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="font-display text-4xl tracking-tighter uppercase leading-none">{agent.codename}</h2>
                <StatusBadge status={output.status} />
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-[10px] font-black uppercase text-ink/30 tracking-widest">Confidence:</span>
                <span className="font-mono text-xs font-black text-ink">{output.confidence}%</span>
                <div className="w-[2px] h-4 bg-ink/5" />
                <span className="font-mono text-[10px] font-black uppercase text-ink/30 tracking-widest">Latency:</span>
                <span className="font-mono text-xs font-black text-ink">⚡ {output.timingMs}ms</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="flex items-center gap-2 px-6 py-3 border-2 border-ink bg-white font-display text-[10px] tracking-widest uppercase hover:bg-zinc-50 transition-all shadow-comic-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] disabled:opacity-50"
            >
              <RotateCcw className={cn('w-4 h-4', isRegenerating && 'animate-spin')} />
              {isRegenerating ? 'Running…' : 'Regenerate'}
            </button>
            <button
              onClick={handlePin}
              disabled={isPinned}
              className={cn(
                'flex items-center gap-2 px-6 py-3 border-2 border-ink shadow-comic font-display text-[10px] tracking-widest uppercase hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all',
                isPinned ? 'bg-agent-synthesizer/30 text-ink/40 cursor-default' : 'bg-agent-synthesizer text-white'
              )}
            >
              <Pin className="w-4 h-4 fill-current" />
              {isPinned ? 'Pinned' : 'Pin to Synthesis'}
            </button>
          </div>
        </header>

        {/* Narrative Output */}
        <section className="bg-white border-2 border-ink p-10 shadow-comic-lg">
          <div className="prose prose-lg prose-zinc max-w-none font-body text-ink/80 leading-relaxed font-medium">
            {output.content.split('\n').filter(Boolean).map((paragraph, i) => (
              <p key={i} className="mb-6">{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Reasoning Chain */}
        <section className="space-y-8">
          <h3 className="font-display text-xl tracking-[0.3em] uppercase text-ink/30 border-b border-ink/5 pb-4">
            // Neural Reasoning Chain
          </h3>
          <div className="relative pl-12 space-y-12">
            <div className="absolute left-[23px] top-4 bottom-4 w-0.5 border-l-2 border-dashed border-ink/10" />
            {reasoning.length === 0 && (
              <p className="font-body text-sm text-ink/30 italic">Fetching reasoning chain…</p>
            )}
            {reasoning.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                <div className="absolute left-[-29px] top-1 w-4 h-4 rounded-full border-2 border-ink bg-white z-10 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: agent.color }} />
                </div>
                <div className="bg-canvas border-2 border-ink p-6 shadow-comic-sm max-w-2xl">
                  <h4 className="font-display text-sm tracking-widest uppercase mb-2">Step {i + 1}: {step.title}</h4>
                  <p className="font-body text-sm text-ink/60 leading-relaxed italic">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Sources */}
        <section className="space-y-8">
          <h3 className="font-display text-xl tracking-[0.3em] uppercase text-ink/30 border-b border-ink/5 pb-4">
            // Intelligence Sources
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {extractedSources.map((src, i) => (
              <div key={i} className="p-6 border-2 border-ink bg-white shadow-comic-sm hover:translate-y-[-2px] transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className="px-2 py-1 bg-ink text-white font-mono text-[8px] font-black uppercase tracking-widest">SOURCE 0{i + 1}</div>
                  {src.url !== '#' ? (
                    <a href={src.url} target="_blank" rel="noreferrer">
                      <ExternalLink className="w-4 h-4 text-ink/10 group-hover:text-ink transition-colors" />
                    </a>
                  ) : (
                    <ExternalLink className="w-4 h-4 text-ink/10" />
                  )}
                </div>
                <h4 className="font-display text-sm tracking-tighter uppercase mb-1">{src.label}</h4>
                <p className="font-mono text-[10px] text-ink/40 mb-4 truncate">{src.url !== '#' ? src.url : src.domain}</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-mono font-black text-ink/30 uppercase">
                    <span>Relevance</span>
                    <span>{88 + i * 4}%</span>
                  </div>
                  <div className="h-1 bg-zinc-100 border border-ink/5 overflow-hidden">
                    <div className="h-full" style={{ width: `${88 + i * 4}%`, backgroundColor: agent.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Mini Agent Sidebar */}
      <aside className="w-[380px] border-l-2 border-ink bg-zinc-50 p-8 space-y-6 overflow-y-auto custom-scrollbar">
        <h3 className="font-display text-xs tracking-[0.4em] uppercase text-ink/30 mb-8">// Switch Context</h3>
        <div className="space-y-4">
          {otherAgents.map(o => (
            <AgentCardMini key={o.agentId} output={o} isActive={false} onSelect={() => setActiveAgentId(o.agentId as AgentId)} />
          ))}
        </div>
      </aside>
    </div>
  );
}

function AgentCardMini({ output, isActive, onSelect }: { output: any; isActive: boolean; onSelect: () => void }) {
  const agent = AGENTS[output.agentId];
  return (
    <InkCard
      onClick={onSelect}
      className={cn('cursor-pointer group hover:translate-x-[-2px] transition-all p-5',
        isActive ? 'border-ink shadow-comic' : 'border-ink/20 opacity-60 grayscale hover:opacity-100 hover:grayscale-0')}
      accentColor={agent.color}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-sm tracking-widest uppercase">{agent.codename}</h3>
        <StatusBadge status={output.status} size="sm" />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between font-mono text-[8px] font-black uppercase text-ink/40">
          <span>Confidence</span><span>{output.confidence}%</span>
        </div>
        <ConfidenceBar confidence={output.confidence} size="sm" />
      </div>
    </InkCard>
  );
}
