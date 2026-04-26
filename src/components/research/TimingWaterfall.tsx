import React from 'react';
import { motion } from 'motion/react';
import { useResearchStore } from '../../store/useResearchStore';
import { AGENTS } from '../../lib/agents';
import { InkCard } from '../ui/InkCard';

export function TimingWaterfall() {
  const currentSession = useResearchStore((state) => state.currentSession);
  if (!currentSession || currentSession.outputs.length === 0) return null;

  const outputs = currentSession.outputs.filter(o => o.agentId !== 'synthesizer');
  const maxTiming = Math.max(...outputs.map(o => o.timingMs), 1);

  return (
    <InkCard className="p-6 bg-canvas/30" accentColor="#0D0D0D">
      <h3 className="font-display text-xs tracking-[0.3em] text-ink/40 mb-6 flex items-center gap-2 uppercase">
        <span className="w-1.5 h-1.5 bg-agent-researcher animate-pulse" />
        // Agent Process Timing Waterfall
      </h3>
      
      <div className="space-y-4">
        {outputs.map((output) => {
          const agent = AGENTS[output.agentId];
          const percentage = (output.timingMs / maxTiming) * 100;
          
          return (
            <div key={output.agentId} className="flex items-center gap-4">
              <div className="w-28 shrink-0">
                <span className="font-mono text-[10px] font-black uppercase text-ink/60">
                  {agent?.name || output.agentId}
                </span>
              </div>
              
              <div className="flex-1 h-3 bg-zinc-200 border border-ink/10 rounded-full relative overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: agent?.color || '#ccc' }}
                />
              </div>
              
              <div className="w-20 text-right">
                <span className="font-mono text-[10px] font-black text-ink">
                  {output.timingMs}ms
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-end">
        <div className="bg-ink text-canvas px-4 py-1 border border-ink shadow-comic-sm">
          <span className="font-mono text-[10px] font-black tracking-widest uppercase">
            Total Pipeline Time: {maxTiming}ms
          </span>
        </div>
      </div>
    </InkCard>
  );
}
