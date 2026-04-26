import React from 'react';
import { cn } from '../../lib/utils';

interface InkButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const InkButton = React.forwardRef<HTMLButtonElement, InkButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-ink text-white border-2 border-ink shadow-comic active:translate-x-1 active:translate-y-1 active:shadow-none',
      secondary: 'bg-white text-ink border-2 border-ink shadow-comic active:translate-x-1 active:translate-y-1 active:shadow-none',
      danger: 'bg-agent-devil text-white border-2 border-ink shadow-comic active:translate-x-1 active:translate-y-1 active:shadow-none',
      ghost: 'bg-transparent text-ink border-transparent hover:bg-ink/5',
    };

    const sizes = {
      sm: 'px-6 py-2 text-xs font-bold uppercase',
      md: 'px-8 py-3 text-sm font-bold uppercase',
      lg: 'px-10 py-4 text-xl font-black uppercase tracking-tighter',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'transition-all cursor-pointer',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
