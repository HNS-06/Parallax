import React, { useEffect, useRef } from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import { AGENTS } from '../../lib/agents';
import { motion, AnimatePresence } from 'motion/react';
import { Bolt, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export function IntelligenceFeed() {
  const { feed, clearFeed } = useResearchStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = React.useState(false);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current && !isPaused) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [feed, isPaused]);

  // Click outside to resume auto-scroll
  useEffect(() => {
    if (!isPaused) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsPaused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isPaused]);

  return (
    <div ref={containerRef} className="flex flex-col h-full max-w-5xl mx-auto p-8 pt-4">
      <div className="flex items-center justify-between mb-8 border-b-4 border-ink pb-4">
        <div className="flex items-center gap-4">
          <h2 className="font-display text-3xl tracking-tighter uppercase">// Intelligence Feed</h2>
          <div className="flex items-center gap-2 px-3 py-1 bg-ink text-agent-researcher rounded-sm font-mono text-[10px] font-black tracking-widest uppercase">
            <span className={cn("w-2 h-2 rounded-full bg-agent-researcher", !isPaused && "animate-pulse")} />
            {isPaused ? 'Feed Paused' : 'Live Swarm Signal'}
          </div>
        </div>
        <div className="font-mono text-[10px] text-ink/40 font-black uppercase tracking-widest">
          Feed Events: {feed.length} // Sync Live
        </div>
      </div>

      <div className="flex-1 relative min-h-0">
        <div 
          ref={scrollRef}
          className={cn(
            "h-full overflow-y-auto pr-4 space-y-2 scrollbar-none pb-20 transition-opacity",
            isPaused && "opacity-80"
          )}
        >
          <AnimatePresence initial={false}>
            {feed.map((entry) => {
              const agent = AGENTS[entry.agentId];
              const isConflict = entry.type === 'conflict';
              
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "group flex items-start gap-4 p-4 border-2 border-ink shadow-comic-sm transition-all",
                    isConflict ? "bg-red-50/50 border-red-500 shadow-red-500/20" : "bg-white"
                  )}
                >
                  <div className="font-mono text-[10px] text-ink/30 font-black w-24 shrink-0 mt-1">
                    [{new Date(entry.timestamp).toLocaleTimeString()}]
                  </div>
                  
                  <div 
                    className="px-2 py-0.5 rounded-sm font-display text-[9px] tracking-widest uppercase border border-ink shrink-0 mt-0.5"
                    style={{ backgroundColor: isConflict ? '#ef4444' : agent?.color, color: isConflict ? 'white' : 'inherit' }}
                  >
                    {isConflict ? 'CONFLICT' : agent?.name || entry.agentId}
                  </div>

                  <div className={cn(
                    "font-body text-sm leading-relaxed",
                    isConflict ? "text-red-700 font-bold" : "text-ink/80"
                  )}>
                    {entry.message}
                  </div>

                  {isConflict && (
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-1 ml-auto" />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {feed.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-20 py-40">
              <Bolt className="w-16 h-16 mb-4 animate-pulse" />
              <p className="font-display text-xl tracking-widest uppercase">Waiting for deployment...</p>
            </div>
          )}
        </div>

        {isPaused && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setIsPaused(false)}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 px-6 py-2 bg-ink text-white border-2 border-white font-display text-[10px] tracking-widest uppercase shadow-comic hover:bg-zinc-800 transition-colors pointer-events-auto z-10"
          >
            Click to Resume Auto-Scroll
          </motion.button>
        )}
      </div>

      {/* Persistence Controls */}
      <div className="fixed bottom-8 left-[292px] right-8 flex justify-center pointer-events-none z-20">
        <div className="bg-ink text-white px-6 py-3 border-2 border-ink shadow-comic flex items-center gap-6 pointer-events-auto">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsPaused(!isPaused)}
            className={cn(
              "font-display text-[10px] tracking-widest uppercase transition-colors",
              isPaused ? "text-agent-researcher" : "hover:text-agent-researcher"
            )}
          >
            {isPaused ? 'Resume Feed' : 'Pause Feed'}
          </motion.button>
          <div className="w-[1px] h-4 bg-white/20" />
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={clearFeed}
            className="font-display text-[10px] tracking-widest uppercase hover:text-red-400 transition-colors"
          >
            Clear Log
          </motion.button>
        </div>
      </div>
    </div>
  );
}
