import React from 'react';
import { motion } from 'motion/react';
import { ResearchDepth } from '../../types';
import { cn } from '../../lib/utils';

interface DepthSelectorProps {
  value: ResearchDepth;
  onChange: (depth: ResearchDepth) => void;
  disabled?: boolean;
}

export function DepthSelector({ value, onChange, disabled }: DepthSelectorProps) {
  const options: { id: ResearchDepth; label: string }[] = [
    { id: 'quick', label: 'QUICK' },
    { id: 'deep', label: 'DEEP' },
    { id: 'exhaustive', label: 'EXHAUSTIVE' },
  ];

  return (
    <div className={cn(
      "flex p-1 border-2 border-ink rounded-full bg-canvas/50 backdrop-blur-sm self-center shadow-comic-sm shrink-0",
      disabled && "opacity-50 pointer-events-none grayscale"
    )}>
      {options.map((opt) => (
        <motion.button
          key={opt.id}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(opt.id)}
          className={cn(
            "px-6 py-2 rounded-full font-display text-[10px] tracking-[0.2em] transition-all whitespace-nowrap",
            value === opt.id
              ? "bg-ink text-agent-researcher shadow-inner"
              : "text-ink/40 hover:text-ink"
          )}
        >
          {opt.label}
        </motion.button>
      ))}
    </div>
  );
}
