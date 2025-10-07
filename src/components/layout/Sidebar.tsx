'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  MessageSquare,
  FolderOpen,
  Eye,
  Settings,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { User, AppState } from '@/types';

interface SidebarProps {
  user: User | null;
  currentTheme: AppState['theme'];
  onThemeToggle: () => void;
  activeView: AppState['activeView'];
  onViewChange: (view: AppState['activeView']) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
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

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  currentTheme,
  onThemeToggle,
  activeView,
  onViewChange,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const getThemeIcon = () => {
    switch (currentTheme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      case 'system':
        return <Monitor className="h-4 w-4" />;
      default:
        return <Sun className="h-4 w-4" />;
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{
        width: isCollapsed ? 80 : 280,
        transition: { duration: 0.2, ease: 'easeInOut' }
      }}
      className="hidden md:flex flex-col bg-sidebar border-r border-sidebar-border h-screen sticky top-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-lg">
            <Code2 className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-w-0"
            >
              <h1 className="font-semibold text-sm text-sidebar-foreground truncate">
                AI Coding Assistant
              </h1>
            </motion.div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleCollapse}
          className="shrink-0"
        >
          <Code2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-12",
                    isCollapsed && "justify-center px-0",
                    isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
                  )}
                  onClick={() => onViewChange(item.id)}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="truncate"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center justify-between">
          <div className={cn("flex items-center gap-3 min-w-0", isCollapsed && "justify-center w-full")}>
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={user?.image || undefined} alt={user?.name || ''} />
              <AvatarFallback className="text-xs">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-w-0"
              >
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {user?.name || 'Guest User'}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email || 'Not signed in'}
                </p>
              </motion.div>
            )}
          </div>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onThemeToggle}
                className="shrink-0"
              >
                {getThemeIcon()}
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};