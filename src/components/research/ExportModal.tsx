import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileDown, FileText, Share2, X, Check, Download, RefreshCw } from 'lucide-react';
import { ResearchSession } from '../../types';
import { exportToPDF, exportToMarkdown } from '../../lib/export';
import { cn } from '../../lib/utils';

interface ExportModalProps {
  session: ResearchSession;
  onClose: () => void;
}

export function ExportModal({ session, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<'pdf' | 'md' | 'link'>('pdf');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    await new Promise(r => setTimeout(r, 800)); // Dramatic pause
    
    if (format === 'pdf') {
      exportToPDF(session);
    } else if (format === 'md') {
      const content = exportToMarkdown(session);
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `parallax-${session.id.substring(0,8)}.md`;
      a.click();
    }
    
    setIsExporting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 sm:p-0">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-2xl bg-canvas border-2 border-ink shadow-comic-lg rounded-2xl overflow-hidden relative z-10"
      >
        <header className="p-8 border-b-2 border-ink flex items-center justify-between">
          <h2 className="font-display text-4xl tracking-tighter uppercase mb-1">// Export Synthesis</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </header>

        <div className="p-8 space-y-10">
          <div className="flex gap-6 items-center">
            <div className="w-1/3 aspect-[3/4] bg-white border-2 border-ink shadow-comic-sm p-4 overflow-hidden relative opacity-50 grayscale select-none">
               <div className="space-y-2">
                  <div className="h-4 bg-ink/10 w-full" />
                  <div className="h-4 bg-ink/5 w-1/2" />
                  <div className="h-40 bg-zinc-50 w-full mt-4" />
               </div>
               <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
            </div>
            
            <div className="flex-1 space-y-6">
               <p className="font-body text-ink/70 text-sm leading-relaxed">
                 Generate a comprehensive dossier of your multi-agent research. Select your preferred transmission format below.
               </p>

               <div className="grid grid-cols-3 gap-3">
                  <FormatButton 
                    label="PDF Dossier" 
                    icon={<FileDown />} 
                    active={format === 'pdf'} 
                    onClick={() => setFormat('pdf')} 
                  />
                  <FormatButton 
                    label="Markdown" 
                    icon={<FileText />} 
                    active={format === 'md'} 
                    onClick={() => setFormat('md')} 
                  />
                  <FormatButton 
                    label="Share Link" 
                    icon={<Share2 />} 
                    active={format === 'link'} 
                    onClick={() => setFormat('link')} 
                  />
               </div>
            </div>
          </div>

          <div className="space-y-4">
             <h3 className="font-display text-xs tracking-[0.4em] uppercase text-ink/30">// Export Options</h3>
             <div className="space-y-2">
                <OptionToggle label="Include Reasoning Chain" checked />
                <OptionToggle label="Annotate Logic Conflicts" checked />
                <OptionToggle label="Full Source Bibliography" checked />
             </div>
          </div>

          <div className="flex items-center justify-between pt-6 border-t-2 border-ink/5">
             <button onClick={onClose} className="font-display text-sm tracking-widest uppercase text-ink/40 hover:text-ink transition-colors">
               Cancel
             </button>
             <button 
               onClick={handleExport}
               className="flex items-center gap-3 px-10 py-4 bg-agent-researcher text-ink font-display text-lg tracking-widest uppercase border-2 border-ink shadow-comic-lg hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
               disabled={isExporting}
             >
               {isExporting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <><Download className="w-5 h-5" /> Export Now ↗</>}
             </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function FormatButton({ label, icon, active, onClick }: { label: string, icon: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center p-4 border-2 transition-all",
        active ? "bg-agent-researcher border-ink shadow-comic-sm" : "bg-white border-ink/5 hover:border-ink/20"
      )}
    >
      <div className={cn("w-6 h-6 mb-2", active ? "text-ink" : "text-ink/20")}>{icon}</div>
      <span className="font-display text-[9px] tracking-widest uppercase font-black">{label}</span>
    </button>
  );
}

function OptionToggle({ label, checked }: { label: string, checked?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 px-4 bg-zinc-50 border border-ink/5">
       <span className="font-display text-[10px] tracking-widest uppercase text-ink/60">{label}</span>
       <div className={cn(
         "w-4 h-4 border-2 border-ink flex items-center justify-center",
         checked ? "bg-agent-researcher" : "bg-white"
       )}>
         {checked && <Check className="w-2 h-2" />}
       </div>
    </div>
  );
}
