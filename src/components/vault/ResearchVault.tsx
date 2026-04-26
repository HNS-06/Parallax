import React from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import { InkCard } from '../ui/InkCard';
import { InkButton } from '../ui/InkButton';
import { History, Search, Download, Trash2 } from 'lucide-react';

export function ResearchVault() {
  const history = useResearchStore((state) => state.history);
  const clearHistory = useResearchStore((state) => state.clearHistory);

  return (
    <div className="max-w-6xl mx-auto py-10">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="font-display text-6xl tracking-tight leading-none mb-4">RESEARCH VAULT</h2>
          <p className="font-mono text-xs text-ink/40 uppercase tracking-widest font-black">Secure encrypted knowledge clusters // {history.length} OBJECTS</p>
        </div>
        <InkButton variant="danger" size="sm" onClick={clearHistory} className="flex items-center gap-2">
          <Trash2 className="w-4 h-4" />
          Purge All
        </InkButton>
      </div>

      {history.length === 0 ? (
        <div className="h-[400px] border-4 border-dashed border-ink/10 flex flex-center flex-col items-center justify-center opacity-40">
           <History className="w-16 h-16 mb-4" />
           <p className="font-mono text-sm uppercase font-black">No artifacts found in the core storage.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {history.map((session) => (
            <InkCard key={session.id} className="p-6 group cursor-pointer hover:scale-[1.02] transition-transform">
              <div className="flex justify-between items-start mb-6">
                <div className="w-10 h-10 bg-ink text-white flex items-center justify-center">
                   <Download className="w-5 h-5" />
                </div>
                <span className="font-mono text-[9px] text-ink/30 font-black">
                  {new Date(session.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              <h3 className="font-display text-2xl mb-4 leading-none uppercase tracking-tight group-hover:text-agent-researcher transition-colors line-clamp-2">
                {session.query}
              </h3>

              <div className="flex items-center gap-4 mt-auto pt-6 border-t border-ink/5">
                <div className="flex -space-x-2">
                   {session.outputs.map((o, i) => (
                      <div 
                        key={i} 
                        className="w-6 h-6 rounded-full border-2 border-white"
                        style={{ backgroundColor: o.agentId === 'researcher' ? '#FFD60A' : o.agentId === 'devil' ? '#FF4D6D' : '#00F5D4' }}
                      />
                   ))}
                </div>
                <span className="font-mono text-[9px] font-black uppercase text-ink/40 tracking-widest">4 AGENTS DEPLOYED</span>
              </div>
            </InkCard>
          ))}
        </div>
      )}
    </div>
  );
}
