'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/components/auth/SessionProvider';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProjectsView } from '@/components/views/ProjectsView';
import { ChatView } from '@/components/views/ChatView';
import { EditorView } from '@/components/views/EditorView';
import { PreviewView } from '@/components/views/PreviewView';
import { SettingsView } from '@/components/views/SettingsView';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';

const AppContent: React.FC = () => {
  const { data: session, status } = useSession();
  const { state, setActiveView } = useApp();
  const { theme, toggleTheme } = useTheme();
  const { user, activeView } = state;
  const [showLoadingTimeout, setShowLoadingTimeout] = useState(false);

  // Add timeout for loading state to prevent infinite loading
  useEffect(() => {
    const timer = setTimeout(() => {
      if (status === 'loading') {
        setShowLoadingTimeout(true);
      }
    }, 5000); // 5 second timeout

    return () => clearTimeout(timer);
  }, [status]);

  // Show loading state while checking authentication
  if (status === 'loading' && !showLoadingTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show fallback if loading takes too long
  if (showLoadingTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center max-w-md">
          <p className="text-muted-foreground mb-4">Taking longer than expected...</p>
          <Button onClick={() => window.location.href = '/auth/signin'}>
            Sign in with GitHub
          </Button>
        </div>
      </div>
    );
  }

  // Redirect to sign in if not authenticated
  if (status === 'unauthenticated') {
    // Redirect to sign-in page
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/signin';
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Redirecting to sign in...</p>
        </div>
      </div>
    );
  }

  const renderCurrentView = () => {
    switch (activeView) {
      case 'projects':
        return <ProjectsView />;
      case 'chat':
        return <ChatView />;
      case 'editor':
        return <EditorView />;
      case 'preview':
        return <PreviewView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <ProjectsView />;
    }
  };

  return (
    <MainLayout
      user={user}
      currentTheme={theme}
      onThemeToggle={toggleTheme}
      activeView={activeView}
      onViewChange={setActiveView}
    >
      {renderCurrentView()}
    </MainLayout>
  );
};

export default function Home() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
