import React from 'react';
import { Menu, X } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export function HamburgerMenu() {
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  
  return (
    <button 
      onClick={toggleSidebar}
      className="md:hidden p-3 bg-white border-2 border-ink shadow-comic-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all mr-4"
    >
      {isSidebarOpen ? <X className="w-5 h-5 text-ink" /> : <Menu className="w-5 h-5 text-ink" />}
    </button>
  );
}
