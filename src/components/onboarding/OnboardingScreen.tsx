import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Check, ArrowRight, ShieldCheck, Cpu, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useUIStore } from '../../store/useUIStore';
import { toast } from '../../store/useToastStore';
import { useSettingsStore } from '../../store/useSettingsStore';

export function OnboardingScreen() {
  const [step, setStep] = useState(1);
  const [apiKey, setApiKey] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const { setOnboarded } = useUIStore();

  const handleVerify = async () => {
    if (!apiKey.trim() || !apiKey.startsWith('gsk_')) {
      toast.error('Key must start with gsk_', 'Invalid Format');
      return;
    }
    setIsVerifying(true);
    try {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${apiKey.trim()}` },
      });
      if (res.ok) {
        localStorage.setItem('GROQ_API_KEY', apiKey.trim());
        toast.success('API key verified! Agents standing by.', 'Connected');
        setStep(2);
      } else {
        toast.error('Invalid key — please check and retry.', 'Auth Failed');
      }
    } catch {
      // Offline / CORS — save anyway and warn
      localStorage.setItem('GROQ_API_KEY', apiKey.trim());
      toast.warning('Could not verify online. Key saved locally.', 'Offline Mode');
      setStep(2);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-ink flex flex-col items-center justify-center p-6 halftone-bg overflow-hidden">
      {/* Corner Marks */}
      <div className="absolute top-8 left-8 w-4 h-4 bg-agent-researcher" />
      <div className="absolute top-8 right-8 w-4 h-4 bg-agent-devil" />
      <div className="absolute bottom-8 left-8 w-4 h-4 bg-agent-factcheck" />
      <div className="absolute bottom-8 right-8 w-4 h-4 bg-agent-synthesizer" />

      <div className="w-full max-w-lg">
        {/* Logo Section */}
        <header className="text-center mb-16">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-display text-8xl md:text-9xl text-agent-researcher tracking-tighter mb-2"
          >
            PARALLAX
          </motion.h1>
          <motion.div 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-center justify-center gap-4"
          >
            <p className="font-body text-xl text-canvas/70 tracking-[0.2em] uppercase">Four Agents. One Truth.</p>
            <span className="px-2 py-1 bg-agent-researcher text-ink font-mono text-[10px] font-black uppercase">
              Powered by Groq ⚡
            </span>
          </motion.div>
        </header>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-canvas/10 -translate-y-1/2" />
          <StepCircle num={1} active={step >= 1} complete={step > 1} label="Connect" />
          <StepCircle num={2} active={step >= 2} complete={step > 2} label="Configure" />
          <StepCircle num={3} active={step >= 3} complete={step > 3} label="Research" />
        </div>

        {/* Cards */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="bg-canvas border-2 border-ink p-10 shadow-comic-lg rounded-2xl"
            >
              <h2 className="font-display text-3xl tracking-tighter uppercase mb-2 text-agent-researcher">// Connect Your Intelligence</h2>
              <p className="font-body text-ink/70 mb-8 leading-relaxed">
                Provide your Groq API key to power the multi-agent synthesis engine. All keys are stored locally.
              </p>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="font-mono text-[10px] font-black uppercase text-ink/40 tracking-widest">Groq API Key</label>
                  <input 
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="gsk_..."
                    className="w-full bg-white border-2 border-ink p-4 font-mono text-sm focus:outline-none focus:border-agent-researcher transition-all"
                  />
                  <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="inline-block font-mono text-[9px] font-black uppercase text-agent-researcher hover:underline">
                    Get Free API Key ↗
                  </a>
                </div>

                <button 
                  onClick={handleVerify}
                  disabled={!apiKey || isVerifying}
                  className={cn(
                    "w-full py-4 bg-agent-researcher text-ink font-display text-lg tracking-widest uppercase border-2 border-ink shadow-comic-lg hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex items-center justify-center gap-3",
                    (!apiKey || isVerifying) && "opacity-50 grayscale cursor-not-allowed"
                  )}
                >
                  {isVerifying ? (
                    <div className="w-5 h-5 border-2 border-ink border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>Verify & Continue <ArrowRight className="w-5 h-5" /></>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="bg-canvas border-2 border-ink p-10 shadow-comic-lg rounded-2xl"
            >
              <h2 className="font-display text-3xl tracking-tighter uppercase mb-6 text-agent-researcher">// Logic Configuration</h2>
              
              <div className="space-y-4 mb-10">
                <ConfigRow icon={<Cpu />} label="Agent Concurrency" desc="Run all 4 agents simultaneously" 
                  checked={useSettingsStore((s) => s.agentConcurrency)} 
                  onClick={() => useSettingsStore.getState().setGlobalToggle('agentConcurrency', !useSettingsStore.getState().agentConcurrency)} />
                <ConfigRow icon={<ShieldCheck />} label="Logic Validation" desc="Cross-reference conflict detection" 
                  checked={useSettingsStore((s) => s.logicValidation)} 
                  onClick={() => useSettingsStore.getState().setGlobalToggle('logicValidation', !useSettingsStore.getState().logicValidation)} />
                <ConfigRow icon={<Zap />} label="High Polling Rate" desc="Optimize for sub-second latency" 
                  checked={useSettingsStore((s) => s.highPollingRate)} 
                  onClick={() => useSettingsStore.getState().setGlobalToggle('highPollingRate', !useSettingsStore.getState().highPollingRate)} />
              </div>

              <button 
                onClick={() => setStep(3)}
                className="w-full py-4 bg-agent-researcher text-ink font-display text-lg tracking-widest uppercase border-2 border-ink shadow-comic-lg hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
              >
                Assemble Agents →
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="bg-canvas border-2 border-ink p-10 shadow-comic-lg rounded-2xl text-center"
            >
              <div className="w-20 h-20 bg-agent-synthesizer rounded-full flex items-center justify-center mx-auto mb-8 border-2 border-ink">
                <Check className="w-10 h-10 text-white" />
              </div>
              <h2 className="font-display text-4xl tracking-tighter uppercase mb-4 text-ink">Ready for extraction</h2>
              <p className="font-body text-ink/70 mb-10 leading-relaxed max-w-sm mx-auto">
                The neural grid is synchronized. Your research environment is fully operational.
              </p>

              <button 
                onClick={() => setOnboarded(true)}
                className="w-full py-4 bg-ink text-white font-display text-lg tracking-widest uppercase border-2 border-ink shadow-comic-lg hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
              >
                Enter Parallax //
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StepCircle({ num, active, complete, label }: { num: number, active: boolean, complete: boolean, label: string }) {
  return (
    <div className="relative flex flex-col items-center gap-2 z-10">
      <div className={cn(
        "w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center font-display text-[10px] transition-all",
        complete ? "bg-agent-synthesizer text-white" : active ? "bg-agent-researcher text-ink scale-110 shadow-comic-sm" : "bg-white text-ink/20"
      )}>
        {complete ? <Check className="w-4 h-4" /> : num}
      </div>
      <span className={cn(
        "font-display text-[8px] uppercase tracking-widest font-black",
        active ? "text-ink" : "text-ink/20"
      )}>{label}</span>
    </div>
  );
}

function ConfigRow({ icon, label, desc, checked, onClick }: { icon: React.ReactNode, label: string, desc: string, checked?: boolean, onClick?: () => void }) {
  return (
    <div className="flex items-center gap-4 p-4 border border-ink/5 bg-white/50 cursor-pointer" onClick={onClick}>
      <div className="p-2 border border-ink/10 bg-zinc-50 text-ink/40">
        {icon}
      </div>
      <div className="flex-1">
        <h4 className="font-display text-[11px] tracking-widest uppercase leading-none mb-1">{label}</h4>
        <p className="font-body text-[10px] text-ink/40 italic">{desc}</p>
      </div>
      <div className={cn(
        "w-5 h-5 border-2 border-ink flex items-center justify-center",
        checked ? "bg-agent-researcher" : "bg-white"
      )}>
        {checked && <Check className="w-3 h-3" />}
      </div>
    </div>
  );
}
