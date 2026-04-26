import React from 'react';
import { SkeletonPulse } from '../ui/Skeletons';

export function HistoryLoading() {
  return (
    <div className="flex flex-col h-full bg-canvas/30 p-6 md:p-10 max-w-6xl mx-auto w-full animate-in fade-in duration-500">
      {/* Header Placeholder */}
      <header className="mb-10">
        <SkeletonPulse className="w-48 md:w-64 h-10 mb-4 border-2 border-ink/10" />
        <div className="h-0.5 w-full bg-ink/10" />
      </header>

      {/* Search Bar & Filter Pills Placeholder */}
      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <div className="flex-1 relative">
          <SkeletonPulse className="w-full h-14 border-2 border-ink/20 shadow-comic-sm bg-white" />
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 md:pb-0">
          {[1, 2, 3].map(i => (
            <SkeletonPulse key={i} className="w-24 h-14 border-2 border-ink/10 bg-white" />
          ))}
        </div>
      </div>

      {/* History Rows Placeholder */}
      <div className="space-y-6">
        {[1, 2, 3, 4, 5].map(i => (
          <div 
            key={i} 
            className="group relative bg-white border-2 border-ink/10 p-6 shadow-comic-sm transition-all flex flex-col md:flex-row md:items-center gap-6"
          >
            {/* Date Tag */}
            <div className="w-24 flex-shrink-0">
              <SkeletonPulse className="w-16 h-4 mb-1" />
              <SkeletonPulse className="w-24 h-6 border border-ink/5" />
            </div>

            {/* Query Content */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <SkeletonPulse className="w-3 h-3 rounded-full" />
                <SkeletonPulse className="w-3/4 h-6" />
              </div>
              <div className="flex gap-2">
                <SkeletonPulse className="w-16 h-4" />
                <SkeletonPulse className="w-20 h-4" />
                <SkeletonPulse className="w-24 h-4" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex md:flex-col gap-2">
               <SkeletonPulse className="w-8 h-8 rounded-sm" />
               <SkeletonPulse className="w-8 h-8 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
