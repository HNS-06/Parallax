import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface InkCardProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
  animate?: boolean;
  style?: React.CSSProperties;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function InkCard({ 
  children, 
  className, 
  accentColor, 
  animate = true, 
  style,
  onClick,
  onMouseEnter,
  onMouseLeave
}: InkCardProps) {
  const Card = animate ? motion.div : 'div';
  
  return (
    <Card
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      initial={animate ? { opacity: 0, y: 20 } : undefined}
      animate={animate ? { opacity: 1, y: 0 } : undefined}
      whileTap={animate ? { scale: 0.98, translateY: 2 } : undefined}
      className={cn(
        'bg-white border-2 border-ink shadow-[3px_3px_0px_#0D0D0D] relative overflow-hidden active:shadow-none transition-shadow',
        className
      )}
      style={{ 
        borderLeftColor: accentColor, 
        borderLeftWidth: accentColor ? '8px' : '2px',
        ...style 
      }}
    >
      <div className="absolute inset-0 halftone-bg pointer-events-none opacity-[0.03]" />
      {children}
    </Card>
  );
}
