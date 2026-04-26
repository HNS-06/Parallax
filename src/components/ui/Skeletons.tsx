import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

export function SkeletonPulse({ className, style }: { className?: string, style?: React.CSSProperties }) {
  return (
    <motion.div
      animate={{ opacity: [0.1, 0.3, 0.1] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      className={cn("bg-ink/5 rounded-sm", className)}
      style={style}
    />
  );
}

export function ResearchSkeleton() {
  return (
    <div className="flex flex-col h-full bg-canvas/30 p-4 md:p-10 max-w-6xl mx-auto w-full animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <SkeletonPulse className="flex-1 h-14 border-2 border-ink/10" />
        <SkeletonPulse className="w-full md:w-48 h-14 border-2 border-ink/10" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-64 border-2 border-ink/10 bg-white p-6 space-y-4">
            <SkeletonPulse className="w-1/2 h-6" />
            <SkeletonPulse className="w-full h-32" />
            <div className="flex justify-between">
              <SkeletonPulse className="w-24 h-4" />
              <SkeletonPulse className="w-16 h-4" />
            </div>
          </div>
        ))}
      </div>
      
      <div className="h-48 border-2 border-ink/10 bg-white p-8">
        <SkeletonPulse className="w-1/3 h-8 mb-4" />
        <SkeletonPulse className="w-full h-20" />
      </div>
    </div>
  );
}

export function VaultSkeleton() {
  return (
    <div className="flex h-full bg-canvas/30">
      <aside className="w-80 border-r-2 border-ink/10 bg-white p-8 space-y-8">
        <SkeletonPulse className="w-24 h-8" />
        <SkeletonPulse className="w-full h-10 border-2 border-ink/10" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => <SkeletonPulse key={i} className="w-full h-8" />)}
        </div>
      </aside>
      <main className="flex-1 p-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 border-2 border-ink/10 bg-white p-6 space-y-4">
              <SkeletonPulse className="w-full h-1" />
              <SkeletonPulse className="w-3/4 h-6" />
              <SkeletonPulse className="w-full h-24" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function NeuralMapSkeleton() {
  return (
    <div className="relative w-full h-full bg-canvas/30 flex items-center justify-center">
      <div className="absolute top-10 left-10">
        <SkeletonPulse className="w-48 h-10 mb-2" />
        <SkeletonPulse className="w-32 h-4" />
      </div>
      
      {/* Central node pulse */}
      <SkeletonPulse className="w-32 h-32 rounded-full border-2 border-ink/10 shadow-2xl" />
      
      {/* Floating orbital pulses */}
      {[1, 2, 3, 4, 5, 6].map(i => {
        const angles = [0, 60, 120, 180, 240, 300];
        const angle = angles[i-1];
        const radius = 200;
        const x = Math.cos(angle * Math.PI / 180) * radius;
        const y = Math.sin(angle * Math.PI / 180) * radius;
        
        return (
          <SkeletonPulse 
            key={i} 
            className="absolute w-16 h-16 rounded-full border border-ink/10"
            style={{ 
              transform: `translate(${x}px, ${y}px)`,
              animationDelay: `${i * 0.2}s`
            }} 
          />
        );
      })}
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="flex h-full bg-canvas/30 overflow-hidden">
      <aside className="w-80 border-r-2 border-ink/10 flex flex-col bg-white overflow-hidden p-8 space-y-6">
        <SkeletonPulse className="w-32 h-8" />
        <div className="space-y-2">
          {[1, 2, 3].map(i => <SkeletonPulse key={i} className="w-full h-12" />)}
        </div>
      </aside>
      <main className="flex-1 p-12 max-w-3xl">
        <div className="space-y-12">
          {[1, 2].map(i => (
            <div key={i} className="space-y-6">
              <div className="flex items-center gap-4">
                <SkeletonPulse className="w-1.5 h-6" />
                <SkeletonPulse className="w-48 h-8" />
              </div>
              <div className="h-48 border-2 border-ink/10 bg-white p-8 space-y-4">
                <SkeletonPulse className="w-full h-6" />
                <SkeletonPulse className="w-full h-6" />
                <SkeletonPulse className="w-1/2 h-6" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
