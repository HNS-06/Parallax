import React from 'react';
import { useResearch } from '../../hooks/useResearch';
import { AgentGrid } from './AgentGrid';
import { SynthesisPanel } from './SynthesisPanel';
import { TimingWaterfall } from './TimingWaterfall';
import { SearchBar } from './SearchBar';
import { DepthSelector } from './DepthSelector';
import { motion, AnimatePresence } from 'motion/react';

export function ResearchScreen() {
  const { currentSession, isSearching, runResearch, depth, setDepth } = useResearch();

  const hasStarted = currentSession && currentSession.outputs.length > 0;
  
  return (
    <div className="flex flex-col h-full bg-canvas/30">
      {/* Search Bar & Depth Selector */}
      <div className="sticky top-0 bg-canvas/80 backdrop-blur-md z-40 border-b-2 border-ink/5 pt-8 pb-6 px-4 md:px-10">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 max-w-6xl mx-auto w-full">
          <SearchBar onSearch={(q) => runResearch(q, depth)} isSearching={isSearching} />
          <DepthSelector value={depth} onChange={setDepth} disabled={isSearching} />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-10 pb-20 custom-scrollbar">
        <div className="max-w-6xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {!hasStarted && !isSearching ? (
              <motion.div 
                key="zero-state"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center py-20 md:py-40 text-center"
              >
                <div className="relative mb-8">
                   <div className="absolute -inset-4 bg-agent-researcher/20 rounded-full blur-2xl animate-pulse" />
                   <h1 className="font-display text-5xl md:text-8xl tracking-tighter text-ink font-black uppercase relative px-4">
                     Deploy the swarm.
                   </h1>
                </div>
                <p className="font-body text-sm md:text-xl text-ink/40 max-w-2xl mx-auto leading-tight uppercase tracking-widest font-bold px-8">
                  Ask anything. Four agents. Parallel intelligence. One synthesis.
                </p>
                
                <div className="flex flex-wrap justify-center gap-3 md:gap-4 mt-10 md:mt-16 max-w-3xl">
                  {[
                    "Impact of AI on semiconductor supply chains",
                    "Geopolitics of the Arctic Council 2026",
                    "Next-gen fusion reactor breakthroughs"
                  ].map((prompt, i) => (
                    <motion.button
                      key={i}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => runResearch(prompt, depth)}
                      className="px-4 md:px-6 py-2 md:py-3 border-2 border-ink shadow-comic-sm font-display text-[8px] md:text-[10px] tracking-widest uppercase hover:bg-white transition-all hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] bg-canvas text-left max-w-xs"
                    >
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="active-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8 md:space-y-12 pt-8 md:pt-12"
              >
                {/* Agent Grid */}
                <AgentGrid />
                
                {/* Timing Waterfall */}
                <div className="hidden md:block">
                  <TimingWaterfall />
                </div>

                {/* Synthesis Panel */}
                <SynthesisPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
