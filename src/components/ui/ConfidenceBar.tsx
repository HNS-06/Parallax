import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface ConfidenceBarProps {
  confidence: number;
  color?: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export function ConfidenceBar({ confidence, color = '#000', size = 'md', showLabel = true }: ConfidenceBarProps) {
  return (
    <div className={cn("w-full", size === 'md' && "space-y-1")}>
      {showLabel && size === 'md' && (
        <div className="flex justify-between items-center">
          <span className="font-mono text-[9px] font-bold text-ink/50 uppercase tracking-tighter">Confidence</span>
          <span className="font-mono text-[10px] font-bold text-ink uppercase">{confidence}%</span>
        </div>
      )}
      <div className={cn("w-full bg-ink/10 relative", size === 'sm' ? "h-1" : "h-1.5")}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${confidence}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
