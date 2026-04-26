import React from 'react';
import { useUIStore } from '../../store/useUIStore';
import { LayoutDashboard, History, Database, Network, Settings, Bolt, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

import { motion, AnimatePresence } from 'motion/react';

export function Sidebar() {
  const { activeScreen, setActiveScreen, isSidebarOpen, toggleSidebar } = useUIStore();

  const navItems = [
    { id: 'research', label: 'Console', icon: LayoutDashboard },
    { id: 'feed', label: 'Feed', icon: Bolt },
    { id: 'neural', label: 'Neural Map', icon: Network },
    { id: 'vault', label: 'Vault', icon: Database },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <AnimatePresence>
      {isSidebarOpen && (
        <motion.aside 
          initial={{ x: -260 }}
          animate={{ x: 0 }}
          exit={{ x: -260 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-[260px] h-screen bg-ink text-canvas flex flex-col fixed left-0 top-0 z-[100] border-r-2 border-ink shadow-2xl md:shadow-none"
        >
          {/* Logo Section */}
          <div className="p-8 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-agent-researcher rounded-sm">
                <Zap className="w-6 h-6 text-ink" strokeWidth={2.5} />
              </div>
              <h1 className="font-display text-3xl tracking-tighter text-white">PARALLAX</h1>
            </div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 mt-2 font-black uppercase">
              Multi-Agent Research
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 mt-8 space-y-1">
            {navItems.map((item) => (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.98, x: 4 }}
                onClick={() => {
                  setActiveScreen(item.id as any);
                  if (window.innerWidth < 768) toggleSidebar();
                }}
                className={cn(
                  'w-full flex items-center space-x-3 px-4 py-3 transition-all group relative border-none text-left',
                  'font-display text-sm tracking-wide uppercase',
                  activeScreen === item.id 
                    ? 'text-agent-researcher' 
                    : 'text-zinc-400 hover:text-white'
                )}
              >
                {/* Active Highlight */}
                <div className={cn(
                  "absolute left-0 top-0 bottom-0 w-1 transition-all duration-300",
                  activeScreen === item.id ? "bg-agent-researcher" : "bg-transparent group-hover:bg-agent-researcher/30"
                )} />
                
                <item.icon className={cn(
                  "w-4 h-4 transition-colors",
                  activeScreen === item.id ? "text-agent-researcher" : "text-current"
                )} />
                <span>{item.label}</span>
              </motion.button>
            ))}
          </nav>

          {/* Bottom Section */}
          <div className="p-6 space-y-4">
            {/* Speed Counter */}
            <div className="bg-zinc-900 border border-zinc-800 p-3 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[8px] text-zinc-500 font-bold uppercase tracking-widest">Groq Speed</span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
              </div>
              <div className="font-mono text-xl font-black text-white tracking-widest">
                850 <span className="text-[10px] text-zinc-600">T/S</span>
              </div>
            </div>

            {/* Powered Badge */}
            <div className="bg-agent-researcher px-3 py-1.5 flex items-center justify-center">
              <span className="font-display text-[9px] font-black tracking-[0.3em] text-ink uppercase">
                Powered by Groq ⚡
              </span>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
