import React from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useUIStore } from '../../store/useUIStore';
import { motion, AnimatePresence } from 'motion/react';
import { MobileNav } from './MobileNav';
import { cn } from '../../lib/utils';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { isSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className="flex h-screen bg-canvas overflow-hidden relative">
      {/* Sidebar Overlay (Mobile) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="md:hidden fixed inset-0 bg-ink/50 backdrop-blur-sm z-[90]" 
          />
        )}
      </AnimatePresence>

      <Sidebar />
      
      <main className={cn(
        "flex-1 flex flex-col h-screen overflow-hidden bg-canvas relative transition-all duration-300",
        "md:ml-[260px]"
      )}>
        <TopBar />
        
        <div className="flex-1 min-h-0 relative h-screen overflow-hidden pb-16 md:pb-0">
          <AnimatePresence mode="wait">
            <motion.div
              key="content-wrapper"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        <MobileNav />
      </main>
    </div>
  );
}
