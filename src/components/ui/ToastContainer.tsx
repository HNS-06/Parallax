import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useToastStore } from '../../store/useToastStore';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const ICONS = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const COLORS = {
  success: {
    bar: 'bg-agent-factcheck',
    icon: 'text-agent-factcheck',
    border: 'border-agent-factcheck',
  },
  error: {
    bar: 'bg-agent-devil',
    icon: 'text-agent-devil',
    border: 'border-agent-devil',
  },
  warning: {
    bar: 'bg-agent-researcher',
    icon: 'text-agent-researcher',
    border: 'border-amber-400',
  },
  info: {
    bar: 'bg-agent-synthesizer',
    icon: 'text-agent-synthesizer',
    border: 'border-agent-synthesizer',
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none" style={{ maxWidth: 360 }}>
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          const colors = COLORS[toast.type];

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.95 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260 }}
              className={cn(
                'pointer-events-auto bg-white border-2 border-ink shadow-comic-lg flex overflow-hidden relative',
                colors.border
              )}
            >
              {/* Left accent bar */}
              <div className={cn('w-1.5 shrink-0', colors.bar)} />

              <div className="flex items-start gap-3 p-4 flex-1 min-w-0">
                <Icon className={cn('w-5 h-5 shrink-0 mt-0.5', colors.icon)} />
                <div className="flex-1 min-w-0">
                  {toast.title && (
                    <p className="font-display text-[11px] tracking-widest uppercase font-black text-ink leading-none mb-1">
                      {toast.title}
                    </p>
                  )}
                  <p className="font-body text-xs text-ink/70 leading-relaxed">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="shrink-0 p-1 hover:bg-zinc-100 rounded-sm transition-colors ml-1"
                >
                  <X className="w-3 h-3 text-ink/40" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
