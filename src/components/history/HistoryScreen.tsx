import React, { useState, useMemo } from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import { InkCard } from '../ui/InkCard';
import { Search, Star, Play, Clock, Calendar, X } from 'lucide-react';
import { AGENTS } from '../../lib/agents';
import { cn } from '../../lib/utils';
import { useResearch } from '../../hooks/useResearch';
import { ResearchSession } from '../../types';
import { useUIStore } from '../../store/useUIStore';
import { toast } from '../../store/useToastStore';

export function HistoryScreen() {
  const { history, setCurrentSession, toggleStar } = useResearchStore();
  const { runResearch } = useResearch();
  const setActiveScreen = useUIStore(s => s.setActiveScreen);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'starred'>('all');

  const filteredHistory = useMemo(() => {
    return history.filter(session => {
      const matchesSearch = session.query.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filter === 'all' || (filter === 'starred' && session.starred);
      return matchesSearch && matchesFilter;
    });
  }, [history, searchQuery, filter]);

  return (
    <div className="flex flex-col h-full bg-canvas/30 p-10 max-w-6xl mx-auto w-full">
      <header className="mb-10">
        <h2 className="font-display text-4xl tracking-tighter uppercase mb-4">// Research History</h2>
        <div className="h-0.5 w-full bg-ink" />
      </header>

      <div className="flex items-center gap-6 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/30" />
          <input
            type="text"
            placeholder="Search queries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border-2 border-ink rounded-sm pl-12 pr-10 py-3 font-body text-sm focus:outline-none focus:shadow-comic-sm transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-zinc-100 rounded-full transition-colors"
            >
              <X className="w-3 h-3 text-ink/40" />
            </button>
          )}
        </div>
        
        <div className="flex p-1 bg-white border-2 border-ink shadow-comic-sm">
          <button 
            onClick={() => setFilter('all')}
            className={cn(
              "px-4 py-1.5 font-display text-[10px] tracking-widest uppercase transition-all",
              filter === 'all' ? "bg-ink text-white" : "hover:bg-zinc-50"
            )}
          >All</button>
          <button 
            onClick={() => setFilter('starred')}
            className={cn(
              "px-4 py-1.5 font-display text-[10px] tracking-widest uppercase transition-all border-l-2 border-ink",
              filter === 'starred' ? "bg-ink text-white" : "hover:bg-zinc-50"
            )}
          >Starred</button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((session) => (
            <HistoryRow 
              key={session.id} 
              session={session} 
              onReRun={() => runResearch(session.query, session.depth)}
              onOpen={() => {
                setCurrentSession(session);
                setActiveScreen('research');
                toast.success(`Loaded: "${session.query.substring(0, 40)}"`, 'Session Restored');
              }}
              onToggleStar={() => toggleStar(session.id)}
            />
          ))
        ) : (
          <div className="py-20 text-center opacity-20">
            <Clock className="w-16 h-16 mx-auto mb-4" />
            <p className="font-display text-2xl tracking-widest uppercase">No history found</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface HistoryRowProps {
  session: ResearchSession;
  onReRun: () => void;
  onOpen: () => void;
  onToggleStar: () => void;
}

function HistoryRow({ session, onReRun, onOpen, onToggleStar }: HistoryRowProps) {
  const primaryAgentId = session.outputs[0]?.agentId || 'researcher';
  const primaryColor = AGENTS[primaryAgentId]?.color || '#000';

  return (
    <InkCard 
      className="group flex flex-col md:flex-row items-stretch cursor-pointer hover:translate-y-[-2px] transition-all"
      style={{ borderLeftWidth: '6px', borderLeftColor: primaryColor }}
    >
      <div className="flex-1 p-6" onClick={onOpen}>
        <div className="flex items-center gap-3 mb-2">
          <h3 className="font-body font-bold text-lg text-ink line-clamp-1">{session.query}</h3>
          <div className="flex gap-1">
            {session.outputs.slice(0, 4).map((o: any, i: number) => (
              <div 
                key={i} 
                className="w-2 h-2 rounded-full border border-ink/20" 
                style={{ backgroundColor: AGENTS[o.agentId]?.color }}
              />
            ))}
          </div>
        </div>
        <p className="font-body text-sm text-ink/50 line-clamp-2 leading-relaxed">
          {session.synthesis || "Synthesis in progress..."}
        </p>
      </div>

      <div className="md:w-64 border-t-2 md:border-t-0 md:border-l-2 border-ink bg-zinc-50/50 p-6 flex flex-col justify-between gap-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 text-ink/30 font-mono text-[9px] font-black uppercase tracking-widest">
              <Calendar className="w-3 h-3" />
              {new Date(session.createdAt).toLocaleDateString()}
            </div>
            <div className="text-ink/20 font-mono text-[9px] font-black uppercase tracking-widest mt-1">
              Depth: {session.depth}
            </div>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleStar(); }}
            className={cn(
              "p-1 rounded-sm transition-colors",
              session.starred ? "text-amber-400" : "text-ink/20 hover:text-amber-200"
            )}
          >
            <Star className={cn("w-5 h-5", session.starred && "fill-amber-400")} />
          </button>
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); onReRun(); }}
          className="w-full py-2 border-2 border-ink font-display text-[10px] tracking-widest uppercase hover:bg-agent-researcher transition-all hover:shadow-comic-sm flex items-center justify-center gap-2"
        >
          Re-Run <Play className="w-3 h-3 fill-current" />
        </button>
      </div>
    </InkCard>
  );
}

