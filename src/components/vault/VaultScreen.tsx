import React, { useState } from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import { useUIStore } from '../../store/useUIStore';
import { InkCard } from '../ui/InkCard';
import { Folder, FolderPlus, ChevronRight, Star, Clock, AlertTriangle, LayoutGrid, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { toast } from '../../store/useToastStore';
import { ResearchSession } from '../../types';
import { exportToPDF } from '../../lib/export';

type SortMode = 'newest' | 'starred' | 'conflicts';

const TAG_BUCKETS: Record<string, string[]> = {
  'Geopolitics':          ['geopolit', 'arctic', 'nato', 'war', 'sanction', 'diplomat'],
  'Artificial Intelligence': ['ai', 'machine learning', 'llm', 'gpt', 'neural', 'deep learning'],
  'Market Analysis':      ['market', 'stock', 'economy', 'financial', 'crypto', 'trade'],
  'Bio-Engineering':      ['bio', 'genome', 'crispr', 'dna', 'protein', 'enzyme'],
};

export function VaultScreen() {
  const { history, toggleStar, clearHistory } = useResearchStore();
  const setActiveScreen  = useUIStore(s => s.setActiveScreen);
  const setCurrentSession = useResearchStore(s => s.setCurrentSession);
  const [sortMode, setSortMode]     = useState<SortMode>('newest');
  const [activeFolder, setActiveFolder] = useState<string>('all');

  const countForTag = (tag: string) =>
    history.filter(s => TAG_BUCKETS[tag]?.some(kw => s.query.toLowerCase().includes(kw))).length;

  const filteredSessions = (() => {
    let list = [...history];
    if (activeFolder !== 'all') {
      const kws = TAG_BUCKETS[activeFolder] ?? [];
      list = list.filter(s => kws.some(kw => s.query.toLowerCase().includes(kw)));
    }
    if (sortMode === 'starred')   list = list.filter(s => s.starred);
    if (sortMode === 'conflicts') list = list.filter(s => s.conflicts?.length > 0);
    return list;
  })();

  const handleOpen = (session: ResearchSession) => {
    setCurrentSession(session);
    setActiveScreen('research');
    toast.success(`Loaded: "${session.query.substring(0, 40)}"`, 'Session Restored');
  };

  const handleStar = (session: ResearchSession) => {
    toggleStar(session.id);
    toast.info(session.starred ? 'Removed from starred.' : 'Starred!', 'Vault');
  };

  const handleExport = (session: ResearchSession) => {
    if (!session.synthesis) { toast.warning('No synthesis yet.', 'Export'); return; }
    exportToPDF(session);
    toast.success('PDF exported.', 'Export');
  };

  return (
    <div className="flex h-full bg-canvas/30 overflow-hidden">
      {/* Folder Sidebar */}
      <aside className="w-80 border-r-2 border-ink flex flex-col bg-white overflow-hidden">
        <header className="p-8 border-b-2 border-ink">
          <h2 className="font-display text-2xl tracking-tighter uppercase mb-4">// Vault</h2>
          <button
            onClick={() => toast.info('Custom folders coming soon.', 'New Folder')}
            className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-ink font-display text-[10px] tracking-widest uppercase hover:bg-zinc-50 shadow-comic-sm transition-all active:scale-95"
          >
            <FolderPlus className="w-4 h-4" /> New Folder
          </button>
        </header>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {[{ id: 'all', label: 'All Research', count: history.length }, ...Object.keys(TAG_BUCKETS).map(t => ({ id: t, label: t, count: countForTag(t) }))].map(folder => (
            <button
              key={folder.id}
              onClick={() => setActiveFolder(folder.id)}
              className={cn('w-full p-3 flex items-center justify-between group transition-all border-l-4',
                activeFolder === folder.id ? 'bg-agent-researcher/10 border-agent-researcher' : 'border-transparent hover:border-ink/10 hover:bg-zinc-50')}
            >
              <div className="flex items-center gap-3">
                <ChevronRight className="w-4 h-4 text-ink/30 group-hover:text-ink" />
                <Folder className="w-4 h-4 text-ink/40 group-hover:text-ink" />
                <span className="font-display text-xs tracking-widest uppercase text-ink/70 group-hover:text-ink">{folder.label}</span>
              </div>
              <span className="font-mono text-[10px] text-ink/30 font-black">{folder.count}</span>
            </button>
          ))}
        </nav>

        {history.length > 0 && (
          <div className="p-4 border-t-2 border-ink">
            <button
              onClick={() => { clearHistory(); toast.success('Vault purged.', 'Cleared'); }}
              className="w-full flex items-center justify-center gap-2 py-2 border-2 border-red-400 text-red-500 font-display text-[9px] tracking-widest uppercase hover:bg-red-50 transition-all"
            >
              <Trash2 className="w-3 h-3" /> Purge Vault
            </button>
          </div>
        )}
      </aside>

      {/* Grid */}
      <main className="flex-1 overflow-y-auto p-10 bg-canvas/30">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <LayoutGrid className="w-5 h-5 text-ink/40" />
            <div className="flex p-1 bg-white border-2 border-ink shadow-comic-sm">
              {(['newest', 'starred', 'conflicts'] as SortMode[]).map((mode, i) => (
                <button key={mode} onClick={() => setSortMode(mode)}
                  className={cn('px-4 py-1.5 font-display text-[9px] tracking-widest uppercase transition-all',
                    i !== 0 && 'border-l-2 border-ink',
                    sortMode === mode ? 'bg-ink text-white' : 'hover:bg-zinc-50')}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <span className="font-mono text-[9px] font-black uppercase text-ink/30 tracking-widest">{filteredSessions.length} session{filteredSessions.length !== 1 ? 's' : ''}</span>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredSessions.map(session => (
            <VaultCard key={session.id} session={session} onOpen={() => handleOpen(session)} onStar={() => handleStar(session)} onExport={() => handleExport(session)} />
          ))}
          {filteredSessions.length === 0 && (
            <div className="col-span-full py-40 text-center opacity-10">
              <Clock className="w-20 h-20 mx-auto mb-4" />
              <p className="font-display text-4xl tracking-widest uppercase">
                {sortMode === 'starred' ? 'No starred sessions' : sortMode === 'conflicts' ? 'No conflicts found' : 'Vault is empty'}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function VaultCard({ session, onOpen, onStar, onExport }: { session: ResearchSession; onOpen: () => void; onStar: () => void; onExport: () => void; }) {
  const hasConflict = session.conflicts?.length > 0;
  return (
    <InkCard className="group h-full flex flex-col hover:translate-y-[-4px] hover:shadow-comic-lg transition-all">
      <div className="flex h-1.5 w-full shrink-0">
        <div className="flex-1 bg-agent-researcher" /><div className="flex-1 bg-agent-devil" />
        <div className="flex-1 bg-agent-factcheck" /><div className="flex-1 bg-agent-synthesizer" />
      </div>
      <div className="p-6 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-4">
          <h3 className="font-display text-lg tracking-tight uppercase leading-tight line-clamp-2 pr-4">{session.query}</h3>
          {hasConflict && (
            <div className="bg-agent-devil/10 text-agent-devil border border-agent-devil px-2 py-0.5 rounded-sm font-mono text-[8px] font-black uppercase animate-pulse">
              <AlertTriangle className="w-2 h-2 inline mr-1" />Conflict
            </div>
          )}
        </div>
        <p className="font-body text-sm text-ink/50 line-clamp-3 mb-6 leading-relaxed italic">
          "{session.synthesis ? session.synthesis.substring(0, 120) + '…' : 'Synthesis pending…'}"
        </p>
        <div className="flex flex-wrap gap-2 mb-8">
          {[session.depth?.toUpperCase(), hasConflict ? 'CONFLICT' : null].filter(Boolean).map(tag => (
            <span key={tag} className="px-2 py-0.5 border border-ink/20 rounded-full font-mono text-[9px] font-black text-ink/40 uppercase">{tag}</span>
          ))}
        </div>
        <div className="mt-auto pt-4 border-t border-ink/5 flex items-center justify-between">
          <span className="font-mono text-[10px] text-ink/20 font-black uppercase tracking-widest">{new Date(session.createdAt).toLocaleDateString()}</span>
          <div className="flex items-center gap-3">
            <button onClick={e => { e.stopPropagation(); onStar(); }} className={cn('transition-colors', session.starred ? 'text-amber-400' : 'text-ink/20 hover:text-amber-300')}>
              <Star className={cn('w-4 h-4', session.starred && 'fill-amber-400')} />
            </button>
            <button onClick={e => { e.stopPropagation(); onExport(); }} className="font-display text-[10px] tracking-widest uppercase text-ink/40 hover:text-ink transition-colors font-black">PDF ↗</button>
            <button onClick={e => { e.stopPropagation(); onOpen(); }} className="font-display text-[10px] tracking-widest uppercase text-ink hover:text-agent-researcher transition-colors font-black">Open →</button>
          </div>
        </div>
      </div>
    </InkCard>
  );
}
