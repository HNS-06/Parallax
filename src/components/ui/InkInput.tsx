import React from 'react';
import { cn } from '../../lib/utils';

interface InkInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function InkInput({ className, ...props }: InkInputProps) {
  return (
    <input
      className={cn(
        'w-full bg-white border-comic px-4 py-3 font-body-md shadow-comic-sm focus:outline-none focus:shadow-comic active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all placeholder:text-ink/30',
        className
      )}
      {...props}
    />
  );
}
