'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import type { User, AppState } from '@/types';

interface MainLayoutProps {
  children: React.ReactNode;
  user: User | null;
  currentTheme: AppState['theme'];
  onThemeToggle: () => void;
  activeView: AppState['activeView'];
  onViewChange: (view: AppState['activeView']) => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  user,
  currentTheme,
  onThemeToggle,
  activeView,
  onViewChange,
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <Sidebar
        user={user}
        currentTheme={currentTheme}
        onThemeToggle={onThemeToggle}
        activeView={activeView}
        onViewChange={onViewChange}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleSidebarToggle}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar - Desktop */}
        <div className="hidden md:flex items-center justify-between px-6 py-4 bg-card border-b border-border shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-foreground capitalize">
              {activeView}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm mobile-touch-target"
              onClick={() => onViewChange('preview')}
            >
              Preview
            </motion.button>
          </div>
        </div>

        {/* Mobile Top Bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-card border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-lg">
              <span className="text-sm font-bold">AI</span>
            </div>
            <h1 className="text-base font-semibold text-foreground truncate">
              {activeView === 'projects' && 'Projects'}
              {activeView === 'chat' && 'AI Chat'}
              {activeView === 'editor' && 'Code Editor'}
              {activeView === 'preview' && 'Preview'}
              {activeView === 'settings' && 'Settings'}
            </h1>
          </div>
          {activeView === 'editor' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg font-medium text-xs mobile-touch-target"
              onClick={() => onViewChange('preview')}
            >
              Preview
            </motion.button>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Navigation */}
        <BottomNav
          activeView={activeView}
          onViewChange={onViewChange}
          className="md:hidden"
        />
      </main>
    </div>
  );
};