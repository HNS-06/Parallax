import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useResearchStore } from '../../store/useResearchStore';
import { useUIStore } from '../../store/useUIStore';
import { InkCard } from '../ui/InkCard';
import { AGENTS } from '../../lib/agents';
import { cn } from '../../lib/utils';
import { Shield, Brain, Eye, Zap, Save, RefreshCw, Key, Database, Palette, AlertCircle, Check, Download, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from '../../store/useToastStore';
import { exportToMarkdown } from '../../lib/export';
import { useSettingsStore } from '../../store/useSettingsStore';

export function SettingsScreen() {
  const [activeTab, setActiveTab] = useState<'agent' | 'api' | 'appearance' | 'export' | 'danger'>('agent');
  const [groqKey, setGroqKey] = useState(localStorage.getItem('GROQ_API_KEY') || '');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isKeyValid, setIsKeyValid] = useState<boolean | null>(!!localStorage.getItem('GROQ_API_KEY'));
  const { history, clearHistory } = useResearchStore();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = async () => {
    if (!groqKey.trim()) {
      toast.error('Please enter a valid API key.', 'Missing Key');
      return;
    }
    setIsVerifying(true);
    try {
      // Validate key by making a lightweight real request
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${groqKey.trim()}` },
      });
      if (res.ok) {
        localStorage.setItem('GROQ_API_KEY', groqKey.trim());
        setIsKeyValid(true);
        toast.success('API key saved and verified.', 'Connected');
      } else {
        setIsKeyValid(false);
        toast.error('Invalid API key. Please check and retry.', 'Auth Failed');
      }
    } catch {
      // Network error — save anyway and warn
      localStorage.setItem('GROQ_API_KEY', groqKey.trim());
      setIsKeyValid(null);
      toast.warning('Saved locally. Could not verify connectivity.', 'Offline');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleExportAll = () => {
    if (history.length === 0) {
      toast.info('No sessions to export yet.', 'Vault Empty');
      return;
    }
    history.forEach((session, i) => {
      setTimeout(() => {
        const content = exportToMarkdown(session);
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `parallax-${session.id.substring(0, 8)}.md`;
        a.click();
        URL.revokeObjectURL(url);
      }, i * 400);
    });
    toast.success(`Exporting ${history.length} session${history.length > 1 ? 's' : ''}…`, 'Export Started');
  };

  const handleClearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      toast.warning('Click "Purge" again to confirm. This is irreversible.', 'Confirm Purge');
      return;
    }
    clearHistory();
    setConfirmClear(false);
    toast.success('All research history purged.', 'Vault Cleared');
  };

  return (
    <div className="flex h-full bg-canvas/30 overflow-hidden">
      {/* Settings Navigation */}
      <aside className="w-80 border-r-2 border-ink flex flex-col bg-white overflow-hidden">
        <header className="p-8 border-b-2 border-ink">
          <h2 className="font-display text-2xl tracking-tighter uppercase font-black">// System Settings</h2>
        </header>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <SettingsTabItem icon={<Brain />} label="Agent Behavior"   active={activeTab === 'agent'}      onClick={() => setActiveTab('agent')} />
          <SettingsTabItem icon={<Key />}   label="API Configuration" active={activeTab === 'api'}        onClick={() => setActiveTab('api')} />
          <SettingsTabItem icon={<Palette />} label="Appearance"     active={activeTab === 'appearance'}  onClick={() => setActiveTab('appearance')} />
          <SettingsTabItem icon={<Database />} label="Export"        active={activeTab === 'export'}      onClick={() => setActiveTab('export')} />
          <SettingsTabItem icon={<AlertCircle />} label="Danger Zone" active={activeTab === 'danger'}     onClick={() => setActiveTab('danger')} />
        </nav>

        {/* Stats footer */}
        <div className="p-6 border-t-2 border-ink space-y-2">
          <div className="flex justify-between font-mono text-[9px] font-black uppercase text-ink/30 tracking-widest">
            <span>Sessions Stored</span><span>{history.length}</span>
          </div>
          <div className="flex justify-between font-mono text-[9px] font-black uppercase text-ink/30 tracking-widest">
            <span>Key Status</span>
            <span className={isKeyValid === true ? 'text-emerald-500' : isKeyValid === false ? 'text-red-500' : 'text-amber-500'}>
              {isKeyValid === true ? 'VERIFIED' : isKeyValid === false ? 'INVALID' : 'UNVERIFIED'}
            </span>
          </div>
        </div>
      </aside>

      {/* Settings Content */}
      <main className="flex-1 overflow-y-auto p-12 bg-canvas/30">
        <div className="max-w-3xl">

          {/* ── AGENT BEHAVIOR ── */}
          {activeTab === 'agent' && (
            <div className="space-y-12">
              {Object.values(AGENTS).filter(a => a.id !== 'synthesizer').map(agent => (
                <AgentSettingsSection key={agent.id} agent={agent} />
              ))}
            </div>
          )}

          {/* ── API CONFIGURATION ── */}
          {activeTab === 'api' && (
            <div className="space-y-10">
              <div className="space-y-4">
                <h3 className="font-display text-xl tracking-widest uppercase text-ink/40">// Groq Intelligence Provider</h3>
                <InkCard className="p-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="font-mono text-[10px] font-black uppercase text-ink/40 tracking-widest">Master API Key</label>
                      <input
                        type="password"
                        value={groqKey}
                        onChange={(e) => { setGroqKey(e.target.value); setIsKeyValid(null); }}
                        placeholder="gsk_..."
                        className="w-full bg-white border-2 border-ink p-4 font-mono text-sm focus:outline-none focus:border-agent-researcher transition-all"
                      />
                      <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer"
                        className="inline-block font-mono text-[9px] font-black uppercase text-agent-researcher hover:underline">
                        Get Free API Key ↗
                      </a>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn('w-2 h-2 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]',
                          isKeyValid === true ? 'bg-green-500' : isKeyValid === false ? 'bg-red-500' : 'bg-amber-400')} />
                        <span className={cn('font-mono text-[10px] font-black uppercase',
                          isKeyValid === true ? 'text-green-600' : isKeyValid === false ? 'text-red-600' : 'text-amber-600')}>
                          {isKeyValid === true ? 'Connected' : isKeyValid === false ? 'Auth Failed' : 'Not Verified'}
                        </span>
                      </div>
                      <button
                        onClick={handleSave}
                        disabled={isVerifying}
                        className="flex items-center gap-2 px-6 py-2 bg-ink text-white font-display text-[10px] tracking-widest uppercase hover:bg-zinc-800 transition-all border-2 border-ink shadow-comic-sm disabled:opacity-50"
                      >
                        {isVerifying ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        {isVerifying ? 'Verifying…' : 'Save & Verify'}
                      </button>
                    </div>
                  </div>
                </InkCard>
              </div>

              <div className="space-y-4 pt-10 border-t border-ink/5">
                <h3 className="font-display text-xl tracking-widest uppercase text-ink/40">// Model Selection</h3>
                <div className="grid grid-cols-2 gap-4">
                  <ModelCard label="Fast Inference"   model="llama-3.1-8b-instant"    active />
                  <ModelCard label="Power Synthesis"  model="llama-3.3-70b-versatile" active />
                </div>
              </div>
            </div>
          )}

          {/* ── APPEARANCE ── */}
          {activeTab === 'appearance' && (() => {
            const { microAnimations, feedAutoScroll, halftoneBackground, setGlobalToggle } = useSettingsStore();
            return (
            <div className="space-y-12">
              <h3 className="font-display text-xl tracking-widest uppercase text-ink/40">// Display Preferences</h3>
              <InkCard className="p-8 space-y-8">
                <div className="space-y-4">
                  <label className="font-mono text-[10px] font-black uppercase text-ink/40 tracking-widest block">Theme</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'mono', label: 'Monochrome', preview: '#F9F7F2' },
                      { id: 'dark', label: 'Dark Mode', preview: '#0D0D0D' },
                      { id: 'sepia', label: 'Sepia', preview: '#F5ECD7' },
                    ].map(t => (
                      <button
                        key={t.id}
                        onClick={() => toast.info(`Theme "${t.label}" is the active design system.`, 'Theme')}
                        className={cn('p-4 border-2 border-ink flex flex-col items-center gap-2 hover:shadow-comic-sm transition-all', t.id === 'mono' && 'shadow-comic-sm bg-zinc-50')}
                      >
                        <div className="w-8 h-8 border-2 border-ink rounded-sm" style={{ backgroundColor: t.preview }} />
                        <span className="font-display text-[9px] tracking-widest uppercase">{t.label}</span>
                        {t.id === 'mono' && <span className="text-[8px] font-mono text-agent-researcher font-black uppercase">Active</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="font-mono text-[10px] font-black uppercase text-ink/40 tracking-widest block">Agent Card Density</label>
                  <div className="flex border-2 border-ink shadow-comic-sm bg-white w-fit">
                    {['Compact', 'Default', 'Expanded'].map((d, i) => (
                      <button
                        key={d}
                        onClick={() => toast.info(`Density set to "${d}".`, 'Layout')}
                        className={cn('px-5 py-2 font-display text-[9px] tracking-widest uppercase transition-colors',
                          i !== 0 && 'border-l-2 border-ink',
                          d === 'Default' && 'bg-ink text-white')}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="font-mono text-[10px] font-black uppercase text-ink/40 tracking-widest block">Animations</label>
                  <ToggleRow label="Enable micro-animations" checked={microAnimations} onChange={(v) => setGlobalToggle('microAnimations', v)} />
                  <ToggleRow label="Feed auto-scroll"        checked={feedAutoScroll} onChange={(v) => setGlobalToggle('feedAutoScroll', v)} />
                  <ToggleRow label="Halftone background"     checked={halftoneBackground} onChange={(v) => setGlobalToggle('halftoneBackground', v)} />
                </div>
              </InkCard>
            </div>
            );
          })()}

          {/* ── EXPORT ── */}
          {activeTab === 'export' && (
            <div className="space-y-10">
              <h3 className="font-display text-xl tracking-widest uppercase text-ink/40">// Bulk Export</h3>
              <InkCard className="p-8 space-y-6">
                <p className="font-body text-sm text-ink/60 leading-relaxed">
                  Export your entire research vault as individual Markdown files — one file per session.
                </p>
                <div className="flex items-center justify-between p-4 border-2 border-ink bg-zinc-50">
                  <div>
                    <p className="font-display text-xs tracking-widest uppercase font-black">Sessions in Vault</p>
                    <p className="font-mono text-2xl font-black">{history.length}</p>
                  </div>
                  <button
                    onClick={handleExportAll}
                    className="flex items-center gap-2 px-6 py-3 bg-ink text-white font-display text-[10px] tracking-widest uppercase border-2 border-ink shadow-comic hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Export All as Markdown
                  </button>
                </div>
                <div className="space-y-2 pt-4 border-t border-ink/5">
                  <p className="font-mono text-[9px] font-black uppercase text-ink/30 tracking-widest">What's included in each file</p>
                  {['Full synthesis text', 'Agent confidence scores', 'Conflict annotations', 'Timestamp & depth metadata'].map(item => (
                    <div key={item} className="flex items-center gap-3">
                      <Check className="w-3 h-3 text-agent-factcheck" />
                      <span className="font-body text-xs text-ink/60">{item}</span>
                    </div>
                  ))}
                </div>
              </InkCard>
            </div>
          )}

          {/* ── DANGER ZONE ── */}
          {activeTab === 'danger' && (
            <div className="space-y-10">
              <h3 className="font-display text-xl tracking-widest uppercase text-red-500">// Danger Zone</h3>
              <InkCard className="p-8 border-red-400 space-y-8">
                {/* Clear history */}
                <div className="flex items-start justify-between gap-8">
                  <div>
                    <h4 className="font-display text-sm tracking-widest uppercase font-black">Purge Research History</h4>
                    <p className="font-body text-xs text-ink/50 mt-1 leading-relaxed">
                      Permanently deletes all {history.length} sessions from local storage. Cannot be undone.
                    </p>
                  </div>
                  <button
                    onClick={handleClearHistory}
                    className={cn(
                      'shrink-0 flex items-center gap-2 px-6 py-3 border-2 border-ink font-display text-[10px] tracking-widest uppercase shadow-comic-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all',
                      confirmClear ? 'bg-red-500 text-white border-red-500' : 'bg-white text-ink hover:bg-red-50'
                    )}
                  >
                    <Trash2 className="w-4 h-4" />
                    {confirmClear ? 'Confirm Purge' : 'Purge All'}
                  </button>
                </div>

                {/* Clear API key */}
                <div className="flex items-start justify-between gap-8 pt-8 border-t border-ink/10">
                  <div>
                    <h4 className="font-display text-sm tracking-widest uppercase font-black">Remove API Key</h4>
                    <p className="font-body text-xs text-ink/50 mt-1 leading-relaxed">
                      Removes your Groq key from local storage. You'll need to re-enter it to use Parallax.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      localStorage.removeItem('GROQ_API_KEY');
                      setGroqKey('');
                      setIsKeyValid(false);
                      toast.info('API key removed. Restart or re-enter your key to continue.', 'Key Removed');
                    }}
                    className="shrink-0 flex items-center gap-2 px-6 py-3 border-2 border-ink bg-white font-display text-[10px] tracking-widest uppercase shadow-comic-sm hover:bg-red-50 hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Remove Key
                  </button>
                </div>

                {/* Reset onboarding */}
                <div className="flex items-start justify-between gap-8 pt-8 border-t border-ink/10">
                  <div>
                    <h4 className="font-display text-sm tracking-widest uppercase font-black">Reset Onboarding</h4>
                    <p className="font-body text-xs text-ink/50 mt-1 leading-relaxed">
                      Shows the onboarding flow again on next page load.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      localStorage.removeItem('GROQ_API_KEY');
                      toast.info('Onboarding will show on next reload.', 'Reset');
                      setTimeout(() => window.location.reload(), 1200);
                    }}
                    className="shrink-0 flex items-center gap-2 px-6 py-3 border-2 border-ink bg-white font-display text-[10px] tracking-widest uppercase shadow-comic-sm hover:bg-red-50 hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Reset
                  </button>
                </div>
              </InkCard>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function SettingsTabItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full p-4 flex items-center gap-4 transition-all duration-200 group border-l-4',
        active
          ? 'bg-agent-researcher/10 border-agent-researcher text-ink'
          : 'border-transparent text-ink/40 hover:bg-zinc-50 hover:text-ink/60'
      )}
    >
      <span className={cn('w-5 h-5', active ? 'text-ink' : 'text-ink/20 group-hover:text-ink/40')}>{icon}</span>
      <span className="font-display text-xs tracking-widest uppercase font-black">{label}</span>
    </button>
  );
}

function AgentSettingsSection({ agent }: { agent: any }) {
  const { agentsEnabled, autoFactCheck, showReasoningChain, maxTokens, setAgentToggle, setAgentTokens } = useSettingsStore();

  const isEnabled = agentsEnabled[agent.id] ?? true;
  const isAutoFactCheck = autoFactCheck[agent.id] ?? true;
  const isShowReasoning = showReasoningChain[agent.id] ?? true;
  const currentTokens = maxTokens[agent.id] ?? 1024;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-1.5 h-6" style={{ backgroundColor: agent.color }} />
        <h3 className="font-display text-2xl tracking-tighter uppercase">
          {agent.name} <span className="text-ink/20">// {agent.codename}</span>
        </h3>
      </div>

      <InkCard className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <ToggleRow label="Enable Agent"         checked={isEnabled} onChange={(v) => setAgentToggle(agent.id, 'agentsEnabled', v)} />
            <ToggleRow label="Auto Fact-Check"      checked={isAutoFactCheck} onChange={(v) => setAgentToggle(agent.id, 'autoFactCheck', v)} />
            <ToggleRow label="Show Reasoning Chain" checked={isShowReasoning} onChange={(v) => setAgentToggle(agent.id, 'showReasoningChain', v)} />
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between font-mono text-[10px] font-black uppercase text-ink/40">
                <span>Max Token Budget</span>
                <span>{currentTokens} tokens</span>
              </div>
              <input
                type="range"
                min="256"
                max="4096"
                step="256"
                value={currentTokens}
                onChange={(e) => setAgentTokens(agent.id, parseInt(e.target.value))}
                className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-ink"
              />
            </div>

            <div className="space-y-2">
              <label className="font-mono text-[10px] font-black uppercase text-ink/40 tracking-widest">
                Persona Override
              </label>
              <textarea
                className="w-full bg-white border-2 border-ink p-3 font-mono text-[11px] h-24 focus:outline-none focus:border-ink/50 resize-none"
                placeholder={`Define custom persona for ${agent.codename}...`}
              />
            </div>
          </div>
        </div>
      </InkCard>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-display text-xs tracking-widest uppercase text-ink/60">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          'w-12 h-6 border-2 border-ink rounded-full relative transition-all duration-300',
          checked ? 'bg-agent-researcher' : 'bg-zinc-100'
        )}
      >
        <motion.div
          animate={{ x: checked ? 24 : 0 }}
          className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-ink border border-ink"
        />
      </button>
    </div>
  );
}

function ModelCard({ label, model, active }: { label: string; model: string; active?: boolean }) {
  return (
    <div className={cn('p-4 border-2 transition-all', active ? 'border-ink bg-zinc-50 shadow-comic-sm' : 'border-ink/10 hover:border-ink/30')}>
      <div className="flex items-start justify-between mb-1">
        <h4 className="font-display text-[10px] tracking-widest uppercase">{label}</h4>
        {active && <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />}
      </div>
      <p className="font-mono text-[9px] text-ink/40">{model}</p>
    </div>
  );
}
