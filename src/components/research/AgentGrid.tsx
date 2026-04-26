import React from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import { AgentCard } from '../agents/AgentCard';
import { motion } from 'motion/react';

export function AgentGrid() {
  const currentSession = useResearchStore((state) => state.currentSession);
  if (!currentSession) return null;

  const agentOutputs = currentSession.outputs.filter(o => o.agentId !== 'synthesizer');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {agentOutputs.map((output, index) => (
        <motion.div
          key={output.agentId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <AgentCard output={output} />
        </motion.div>
      ))}
    </div>
  );
}
