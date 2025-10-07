'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  MessageSquare,
  FolderOpen,
  Eye,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AppState } from '@/types';

interface BottomNavProps {
  activeView: AppState['activeView'];
  onViewChange: (view: AppState['activeView']) => void;
  className?: string;
}

const navigationItems = [
  {
    id: 'projects' as const,
    label: 'Projects',
    icon: FolderOpen,
  },
  {
    id: 'chat' as const,
    label: 'Chat',
    icon: MessageSquare,
  },
  {
    id: 'editor' as const,
    label: 'Editor',
    icon: Code2,
  },
  {
    id: 'preview' as const,
    label: 'Preview',
    icon: Eye,
  },
  {
    id: 'settings' as const,
    label: 'Settings',
    icon: Settings,
  },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  onViewChange,
  className
}) => {
  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className={cn(
        "md:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border z-50",
        className
      )}
    >
      <div className="flex items-center justify-around px-2 py-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-lg transition-colors mobile-touch-target",
                "min-w-[44px] min-h-[44px]",
                isActive
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.1 : 1,
                  transition: { duration: 0.2 }
                }}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
              <motion.span
                animate={{
                  opacity: isActive ? 1 : 0.7,
                  scale: isActive ? 1 : 0.9,
                }}
                className="text-xs font-medium"
              >
                {item.label}
              </motion.span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
};