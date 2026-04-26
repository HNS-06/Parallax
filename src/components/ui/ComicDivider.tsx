import React from 'react';
import { cn } from '../../lib/utils';

interface ComicDividerProps {
  label?: string;
  className?: string;
}

export function ComicDivider({ label, className }: ComicDividerProps) {
  return (
    <div className={cn("relative flex items-center py-4", className)}>
      <div className="flex-grow border-t-2 border-ink" />
      {label && (
        <span className="flex-shrink mx-4 font-display text-lg tracking-widest text-ink/40 uppercase">
          {label}
        </span>
      )}
      <div className="flex-grow border-t-2 border-ink" />
    </div>
  );
}
