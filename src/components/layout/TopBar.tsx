import React, { useState } from 'react';
import { Search, Zap } from 'lucide-react';
import { InkButton } from '../ui/InkButton';
import { useResearchStore } from '../../store/useResearchStore';
import { useResearch } from '../../hooks/useResearch';
import { cn } from '../../lib/utils';
import { toast } from '../../store/useToastStore';

import { HamburgerMenu } from './HamburgerMenu';
import { useUIStore } from '../../store/useUIStore';

export function TopBar() {
  const [query, setQuery] = useState('');
  const [depth, setDepth] = useState<'quick' | 'deep' | 'exhaustive'>('deep');
  const { runResearch } = useResearch();
  const setExportModalOpen = useUIStore(state => state.setExportModalOpen);
  // Reactive selector — updates live as research runs
  const currentQuery = useResearchStore(state => state.currentSession?.query);

  const handleSearch = () => {
    if (!query.trim()) return;
    runResearch(query, depth);
    setQuery('');
  };

  return (
    <header className="h-20 bg-canvas border-b-2 border-ink flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center">
        <HamburgerMenu />
        <div className="hidden md:flex items-baseline space-x-4">
          <span className="text-[10px] font-mono opacity-50 uppercase">Query:</span>
          <h2 className="text-xl font-bold uppercase tracking-tight text-ink max-w-[200px] truncate">
            {currentQuery || "New Research Objective"}
          </h2>
        </div>
      </div>

      <div className="flex-1 max-w-xl mx-auto px-4 md:px-10">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-4 h-4 text-ink opacity-40" />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Deploy agents..."
            className="w-full h-10 border-2 border-ink px-10 font-body text-xs focus:ring-0 focus:outline-none focus:bg-white shadow-comic-sm transition-all uppercase font-bold"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4">
        <button 
          onClick={() => setExportModalOpen(true)}
          className="md:hidden p-2 bg-ink text-white shadow-comic-sm rounded-sm"
        >
          <Zap className="w-4 h-4" />
        </button>

        <div className="hidden md:flex border-2 border-ink shadow-comic-sm bg-white">
          <button 
            onClick={() => setDepth('quick')}
            className={cn("px-3 py-1 text-[10px] font-bold uppercase transition-colors", depth === 'quick' ? 'bg-ink text-white' : 'hover:bg-zinc-100')}
          >Quick</button>
          <button 
            onClick={() => setDepth('deep')}
            className={cn("px-3 py-1 text-[10px] font-bold uppercase border-l-2 border-ink transition-colors", depth === 'deep' ? 'bg-ink text-white' : 'hover:bg-zinc-100')}
          >Deep</button>
          <button 
            onClick={() => setDepth('exhaustive')}
            className={cn("px-3 py-1 text-[10px] font-bold uppercase border-l-2 border-ink transition-colors", depth === 'exhaustive' ? 'bg-ink text-white' : 'hover:bg-zinc-100')}
          >Full</button>
        </div>
        
        <InkButton 
          variant="primary" 
          size="sm" 
          onClick={() => setExportModalOpen(true)}
          className="px-6 py-2 bg-ink text-white text-xs shadow-comic active:translate-x-1 active:translate-y-1 active:shadow-none"
        >
          Export
        </InkButton>
      </div>
    </header>
  );
}
