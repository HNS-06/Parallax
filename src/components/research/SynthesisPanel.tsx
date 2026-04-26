import React from 'react';
import { InkCard } from '../ui/InkCard';
import ReactMarkdown from 'react-markdown';
import { Download, Zap, Sparkles, BookOpen, Share2, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { useResearchStore } from '../../store/useResearchStore';

import { useUIStore } from '../../store/useUIStore';

export function SynthesisPanel() {
  const currentSession = useResearchStore((state) => state.currentSession);
  const setExportModalOpen = useUIStore(state => state.setExportModalOpen);
  const setActiveScreen = useUIStore(state => state.setActiveScreen);
  const setSelectedAgentId = useUIStore(state => state.setSelectedAgentId);

  if (!currentSession || !currentSession.synthesis) return null;

  // Derive real findings from synthesis text
  const lines = currentSession.synthesis.split('\n').filter(l => l.trim().length > 30);
  const conflicts = currentSession.conflicts || [];
  const avgConfidence = currentSession.outputs.length
    ? Math.round(currentSession.outputs.reduce((s, o) => s + o.confidence, 0) / currentSession.outputs.length)
    : 0;

  const findings = [
    {
      title: 'Dominant Thesis',
      desc: lines[0]?.trim().substring(0, 120) + (lines[0]?.length > 120 ? '…' : '') || 'Core intelligence extracted from synthesis layer.',
    },
    {
      title: conflicts.length > 0 ? `${conflicts.length} Logic Conflict${conflicts.length > 1 ? 's' : ''} Detected` : 'No Conflicts Found',
      desc: conflicts.length > 0
        ? `Devil's Advocate flagged contradictions on: ${conflicts.slice(0, 2).map(c => c.topic || 'unknown').join(', ')}.`
        : 'All three agents reached consistent conclusions across the analysis.',
    },
    {
      title: `Source Integrity: ${avgConfidence}%`,
      desc: lines[Math.floor(lines.length / 2)]?.trim().substring(0, 120) + '…' || `Fact Checker verified claims at an average confidence of ${avgConfidence}%.`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-12"
    >
      <InkCard className="border-l-[12px] border-l-[#7C3AED] relative p-8 bg-white" accentColor="#0D0D0D">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-[#7C3AED] p-2 rounded-sm text-white border-2 border-ink shadow-comic-sm">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-3xl tracking-tighter uppercase leading-none text-ink">// Final Synthesis</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono text-[9px] font-black bg-ink text-white px-2 py-0.5 rounded-sm uppercase tracking-widest">
                  Version 7.4.0-Beta
                </span>
                <span className="font-mono text-[9px] font-black text-ink/30 uppercase tracking-[0.2em]">
                  Verified by Swarm Matrix
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setExportModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 border-2 border-ink font-display text-[10px] tracking-widest uppercase hover:bg-zinc-50 transition-all shadow-comic-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] bg-white text-ink"
            >
              <Download className="w-3 h-3" />
              Export Report
            </button>
          </div>
        </div>

        {/* Findings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {findings.map((finding, i) => (
            <div key={i} className="p-4 border-2 border-ink bg-[#F5F3FF] shadow-comic-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-8 h-8 bg-ink/5 translate-x-4 -translate-y-4 rotate-45 group-hover:bg-[#7C3AED]/10 transition-all" />
              <h4 className="font-display text-[10px] tracking-widest uppercase text-[#7C3AED] mb-2 font-black">
                {finding.title}
              </h4>
              <p className="font-body text-xs leading-relaxed text-ink/70">
                {finding.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Main Analysis */}
        <div className="prose prose-zinc max-w-none prose-p:leading-relaxed prose-headings:font-display prose-headings:uppercase prose-headings:tracking-widest prose-headings:text-ink/40 prose-headings:text-sm">
          <div className="bg-canvas border-2 border-ink p-6 relative">
            <div className="absolute top-0 right-0 p-3">
               <BookOpen className="w-5 h-5 text-ink/10" />
            </div>
            <ReactMarkdown>{currentSession.synthesis}</ReactMarkdown>
          </div>
        </div>

        {/* CTA Footer */}
        <div className="mt-10 flex items-center justify-between border-t border-ink/5 pt-8">
          <div className="flex items-center gap-3 text-ink/40">
             <Zap className="w-4 h-4" />
             <span className="font-mono text-[10px] font-black uppercase tracking-widest">
               Deep Dive Optimization Ready
             </span>
          </div>
          <button 
            onClick={() => {
              setSelectedAgentId('researcher');
            }}
            className="px-8 py-3 bg-[#7C3AED] text-white border-2 border-ink shadow-comic font-display text-xs tracking-[0.3em] uppercase hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all active:scale-95"
          >
            Initialize Deep Dive
          </button>
        </div>
      </InkCard>
    </motion.div>
  );
}
