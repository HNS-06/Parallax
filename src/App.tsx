/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { ResearchScreen } from './components/research/ResearchScreen';
import { NeuralMapScreen } from './components/neural/NeuralMapScreen';
import { VaultScreen } from './components/vault/VaultScreen';
import { IntelligenceFeed } from './components/feed/IntelligenceFeed';
import { HistoryScreen } from './components/history/HistoryScreen';
import { DeepDiveScreen } from './components/deepdive/DeepDiveScreen';
import { motion, AnimatePresence } from 'motion/react';
import { useUIStore } from './store/useUIStore';

import { SettingsScreen } from './components/settings/SettingsScreen';
import { OnboardingScreen } from './components/onboarding/OnboardingScreen';
import { ExportModal } from './components/research/ExportModal';
import { useResearchStore } from './store/useResearchStore';
import { HistoryLoading } from './components/history/HistoryLoading';
import { ResearchSkeleton, VaultSkeleton, NeuralMapSkeleton, SettingsSkeleton } from './components/ui/Skeletons';
import { ToastContainer } from './components/ui/ToastContainer';

function App() {
  const { activeScreen, selectedAgentId, isOnboarded, isExportModalOpen, setExportModalOpen } = useUIStore();
  const currentSession = useResearchStore(state => state.currentSession);
  const [isScreenLoading, setIsScreenLoading] = useState(false);

  // Simulate route loading for perceived performance/transition feel
  useEffect(() => {
    setIsScreenLoading(true);
    const timer = setTimeout(() => setIsScreenLoading(false), 500);
    return () => clearTimeout(timer);
  }, [activeScreen]);

  if (!isOnboarded) {
    return <OnboardingScreen />;
  }

  const renderScreen = () => {
    if (selectedAgentId) {
      return <DeepDiveScreen agentId={selectedAgentId} />;
    }

    if (isScreenLoading) {
      switch (activeScreen) {
        case 'research': return <ResearchSkeleton />;
        case 'history': return <HistoryLoading />;
        case 'vault': return <VaultSkeleton />;
        case 'neural': return <NeuralMapSkeleton />;
        case 'settings': return <SettingsSkeleton />;
        default: return <ResearchSkeleton />;
      }
    }

    switch (activeScreen) {
      case 'research':
        return <ResearchScreen />;
      case 'feed':
        return <IntelligenceFeed />;
      case 'history':
        return <HistoryScreen />;
      case 'vault':
        return <VaultScreen />;
      case 'neural':
        return <NeuralMapScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <ResearchScreen />;
    }
  };

  return (
    <>
      <MainLayout>
        {renderScreen()}
      </MainLayout>

      <AnimatePresence>
        {isExportModalOpen && currentSession && (
          <ExportModal 
            session={currentSession} 
            onClose={() => setExportModalOpen(false)} 
          />
        )}
      </AnimatePresence>

      <ToastContainer />
    </>
  );
}

export default App;

