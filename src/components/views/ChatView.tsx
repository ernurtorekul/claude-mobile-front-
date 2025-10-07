'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { generateId } from '@/lib/utils';
import type { ChatMessage } from '@/types';
import { useApp } from '@/context/AppContext';

export const ChatView: React.FC = () => {
  const { state, addMessage } = useApp();
  const { currentProject } = state;
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (content: string) => {
    if (!currentProject) {
      // If no project is selected, create a temporary session or show a message
      console.log('No project selected for chat');
      return;
    }

    setIsLoading(true);

    // Add user message
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    addMessage(currentProject.id, userMessage);

    try {
      // Call AI API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          projectId: currentProject.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const aiResponse = await response.json();

      const aiMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: aiResponse.content,
        timestamp: new Date().toISOString(),
        code: aiResponse.code,
        fileName: aiResponse.fileName,
      };

      addMessage(currentProject.id, aiMessage);
    } catch (error) {
      console.error('Error sending message:', error);

      // Add error message
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date().toISOString(),
      };

      addMessage(currentProject.id, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentProject) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center py-12">
        <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
          <Bot className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No project selected
        </h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-md">
          Select a project to start chatting with the AI assistant about your code.
        </p>
        <Button onClick={() => state.activeView = 'projects'}>
          Go to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">AI Assistant</h2>
            <p className="text-sm text-muted-foreground">
              Project: {currentProject.name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="relative"
          >
            <Sparkles className="h-4 w-4 text-primary" />
          </motion.div>
          <span className="text-xs text-muted-foreground">Online</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1">
        <ChatPanel
          messages={currentProject.messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-t border-border bg-card">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs text-muted-foreground mb-2">Quick actions:</p>
          <div className="flex flex-wrap gap-2">
            {[
              'Create a React component',
              'Explain this code',
              'Help me debug',
              'Review my code',
              'Add TypeScript types'
            ].map((suggestion) => (
              <Button
                key={suggestion}
                variant="outline"
                size="sm"
                onClick={() => handleSendMessage(suggestion)}
                className="text-xs"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};