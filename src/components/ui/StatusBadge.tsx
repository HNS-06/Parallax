import React from 'react';
import { cn } from '../../lib/utils';
import { AgentStatus } from '../../types';

interface StatusBadgeProps {
  status: AgentStatus;
  color?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, color, size = 'md' }: StatusBadgeProps) {
  const configs = {
    standby: { label: 'STANDBY', className: 'bg-zinc-200 text-zinc-600' },
    thinking: { label: 'THINKING...', className: 'animate-pulse' },
    done: { label: 'DONE', className: 'bg-agent-factcheck text-ink' },
    error: { label: 'ERROR', className: 'bg-agent-devil text-white' },
  };

  const config = configs[status];

  return (
    <div
      className={cn(
        'font-mono font-bold border-comic-sm rounded-sm uppercase inline-block',
        size === 'sm' ? "text-[8px] px-1.5 py-0" : "text-[10px] px-2 py-0.5",
        config.className
      )}
      style={status === 'thinking' ? { backgroundColor: color, color: '#0D0D0D' } : {}}
    >
      {config.label}
    </div>
  );
}
