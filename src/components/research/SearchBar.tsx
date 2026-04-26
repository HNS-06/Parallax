import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isSearching: boolean;
}

export function SearchBar({ onSearch, isSearching }: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isSearching) return;
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex-1">
      <div className={cn(
        "relative flex items-center transition-all duration-300",
        "border-2 border-ink rounded-full bg-white px-2 py-1.5",
        "shadow-comic focus-within:shadow-none focus-within:translate-x-[2px] focus-within:translate-y-[2px]",
        "focus-within:border-agent-researcher"
      )}>
        <Search className="w-5 h-5 ml-4 text-ink/40" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask anything. Deploy the swarm."
          className="flex-1 bg-transparent px-4 py-2 text-ink font-body placeholder:italic placeholder:text-ink/30 focus:outline-none"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.95 }}
          disabled={isSearching || !query.trim()}
          className={cn(
            "bg-agent-researcher text-ink font-display text-sm tracking-widest px-8 py-2.5 rounded-full",
            "border-2 border-ink shadow-comic-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]",
            "transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
          )}
        >
          RESEARCH
        </motion.button>
      </div>
    </form>
  );
}
