import React from 'react';
import { LayoutDashboard, Database, History, Settings, Network } from 'lucide-react';
import { useUIStore, Screen } from '../../store/useUIStore';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

export function MobileNav() {
  const { activeScreen, setActiveScreen, selectedAgentId } = useUIStore();
  
  if (selectedAgentId) return null;

  const items: { id: Screen, label: string, icon: any }[] = [
    { id: 'research', label: 'Console', icon: LayoutDashboard },
    { id: 'neural', label: 'Map', icon: Network },
    { id: 'vault', label: 'Vault', icon: Database },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-ink border-t border-canvas/10 flex items-stretch z-50">
      {items.map((item) => {
        const isActive = activeScreen === item.id;
        const Icon = item.icon;
        
        return (
          <button
            key={item.id}
            onClick={() => setActiveScreen(item.id)}
            className="flex-1 flex flex-col items-center justify-center relative transition-all"
          >
            <Icon className={cn(
              "w-5 h-5 mb-1 transition-colors",
              isActive ? "text-agent-researcher" : "text-canvas/40"
            )} />
            <span className={cn(
              "font-display text-[8px] tracking-widest uppercase font-black",
              isActive ? "text-canvas" : "text-canvas/20"
            )}>
              {item.label}
            </span>
            {isActive && (
              <motion.div 
                layoutId="active-tab-mobile"
                className="absolute bottom-0 left-4 right-4 h-0.5 bg-agent-researcher"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
