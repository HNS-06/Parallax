import React from 'react';
import { AgentOutput, AgentId } from '../../types';
import { AGENTS } from '../../lib/agents';
import { InkCard } from '../ui/InkCard';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { cn } from '../../lib/utils';
import { Terminal, ShieldCheck, AlertCircle, Cpu, Zap } from 'lucide-react';
import { highlightConflicts } from '../../lib/conflict';
import { useResearchStore } from '../../store/useResearchStore';

interface AgentCardProps {
  output: AgentOutput;
  isSynthesizer?: boolean;
}

import { useUIStore } from '../../store/useUIStore';

export function AgentCard({ output }: AgentCardProps) {
  const currentSession = useResearchStore(state => state.currentSession);
  const setSelectedAgentId = useUIStore(state => state.setSelectedAgentId);
  const agent = AGENTS[output.agentId];
  if (!agent) return null;

  const conflicts = currentSession?.conflicts || [];
  const processedContent = highlightConflicts(output.content, conflicts, output.agentId);

  const icons = {
    researcher: Terminal,
    devil: AlertCircle,
    factcheck: ShieldCheck,
    synthesizer: Cpu,
  };

  const Icon = icons[output.agentId as AgentId] || Terminal;
  const isThinking = output.status === 'thinking';

  return (
    <InkCard 
      className={cn(
        "group h-full flex flex-col transition-all duration-300",
        isThinking && "animate-pulse border-ink ring-4 ring-offset-2 ring-transparent",
        !isThinking && "hover:translate-y-[-4px] hover:shadow-comic-lg"
      )}
      accentColor={agent.color}
      style={{ 
        borderColor: isThinking ? agent.color : '#0D0D0D'
      }}
    >
      {/* Top Accent Bar */}
      <div 
        className="h-1.5 w-full shrink-0" 
        style={{ backgroundColor: agent.color }} 
      />
      
      <div className="p-5 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="p-1.5 rounded-sm border border-ink shadow-comic-sm"
              style={{ backgroundColor: agent.bgColor }}
            >
              <Icon className="w-4 h-4 text-ink" />
            </div>
            <div>
              <span className="font-display text-[10px] tracking-[0.2em] uppercase text-ink/40 font-black">Agent {agent.id}</span>
              <h3 className="font-display text-sm tracking-widest text-ink block uppercase leading-none mt-0.5">{agent.codename}</h3>
            </div>
          </div>
          <StatusBadge status={output.status} />
        </div>

        {/* Content Area */}
        <div className={cn(
          "flex-1 mb-6 overflow-y-auto max-h-80 scrollbar-none",
          isThinking && "opacity-50"
        )}>
          {isThinking && !output.content ? (
            <div className="space-y-3">
              <div className="h-4 bg-zinc-100 animate-pulse w-full" />
              <div className="h-4 bg-zinc-100 animate-pulse w-5/6" />
              <div className="h-4 bg-zinc-100 animate-pulse w-4/6" />
            </div>
          ) : (
            <div 
              className="prose prose-sm prose-zinc max-w-none prose-p:leading-relaxed prose-li:my-1 text-ink/80 font-medium"
              dangerouslySetInnerHTML={{ __html: processedContent.replace(/\n/g, '<br/>') }}
            />
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-ink/5 mt-auto space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3 text-ink/30" />
              <span className="font-mono text-[9px] font-black text-ink/40 uppercase tracking-widest">
                Latency: {output.timingMs}ms
              </span>
            </div>
            <button 
              className="px-2 py-0.5 rounded-sm font-mono text-[9px] font-black tracking-widest border border-ink/10 bg-zinc-50 hover:bg-ink hover:text-white transition-all"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedAgentId(output.agentId);
              }}
            >
              DEEP DIVE →
            </button>
          </div>
          <div className="space-y-1">
             <div className="flex justify-between items-center mb-1">
                <span className="font-mono text-[8px] font-black uppercase text-ink/30">Intelligence Confidence</span>
                <span className="font-mono text-[9px] font-black text-ink">{output.confidence}%</span>
             </div>
             <ConfidenceBar confidence={output.confidence} color={agent.color} />
          </div>
        </div>
      </div>
    </InkCard>
  );
}
