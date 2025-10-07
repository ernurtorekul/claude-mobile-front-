'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Settings as SettingsIcon,
  Github,
  Palette,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { useSession } from 'next-auth/react';

export const SettingsView: React.FC = () => {
  const { state, signOut } = useApp();
  const { theme, toggleTheme } = useTheme();
  const { data: session } = useSession();
  const { user } = state;

  const handleSignOut = async () => {
    await signOut();
  };

  const settingsSections = [
    {
      title: 'Account',
      icon: User,
      items: [
        {
          label: 'Profile Information',
          description: 'Update your name, email, and avatar',
          action: 'Edit Profile'
        },
        {
          label: 'GitHub Integration',
          description: 'Connect your GitHub account',
          action: 'Connected',
          status: 'connected'
        },
        {
          label: 'Preferences',
          description: 'Language, timezone, and other preferences',
          action: 'Configure'
        }
      ]
    },
    {
      title: 'Appearance',
      icon: Palette,
      items: [
        {
          label: 'Theme',
          description: 'Choose your preferred theme',
          action: (
            <div className="flex items-center gap-2">
              <span className="text-sm capitalize">{theme}</span>
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                Change
              </Button>
            </div>
          )
        },
        {
          label: 'Editor Settings',
          description: 'Font size, tab size, and editor preferences',
          action: 'Configure'
        },
        {
          label: 'Code Preview',
          description: 'Default viewport size and preview settings',
          action: 'Configure'
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          label: 'Email Notifications',
          description: 'Receive updates about your projects',
          action: <Switch defaultChecked />
        },
        {
          label: 'Browser Notifications',
          description: 'Get notified in your browser',
          action: <Switch />
        },
        {
          label: 'AI Response Alerts',
          description: 'Notify when AI completes a task',
          action: <Switch defaultChecked />
        }
      ]
    },
    {
      title: 'Security & Privacy',
      icon: Shield,
      items: [
        {
          label: 'Privacy Settings',
          description: 'Control your data and privacy',
          action: 'Manage'
        },
        {
          label: 'Connected Apps',
          description: 'Manage third-party integrations',
          action: 'View'
        },
        {
          label: 'Data Export',
          description: 'Download your project data',
          action: 'Export'
        }
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account and application preferences
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* User Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={user?.image || undefined} alt={user?.name || ''} />
                    <AvatarFallback className="text-lg">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-xl font-semibold">{user?.name || 'Guest User'}</h2>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      GitHub: {user?.githubAccessToken ? 'Connected' : 'Not connected'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Account created: {user ? 'Just now' : 'Guest session'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Github className="h-4 w-4 mr-2" />
                      {user?.githubAccessToken ? 'Manage' : 'Connect'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleSignOut}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Settings Sections */}
          {settingsSections.map((section, index) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className="h-5 w-5" />
                      {section.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {section.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className="flex items-center justify-between py-3 border-b border-border last:border-b-0"
                      >
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-foreground">
                            {item.label}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {typeof item.action === 'string' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={('status' in item) && item.status === 'connected'}
                            >
                              {item.action}
                            </Button>
                          ) : (
                            item.action
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}

          {/* Help Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: settingsSections.length * 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Help & Support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <h3 className="font-medium">Documentation</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Learn how to use the AI Coding Assistant
                      </p>
                    </div>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <h3 className="font-medium">Keyboard Shortcuts</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        View all available shortcuts
                      </p>
                    </div>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <h3 className="font-medium">API Reference</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Explore API documentation
                      </p>
                    </div>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <h3 className="font-medium">Contact Support</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Get help from our team
                      </p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* App Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (settingsSections.length + 1) * 0.1 }}
            className="text-center py-8"
          >
            <p className="text-xs text-muted-foreground">
              AI Coding Assistant v1.0.0
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Built with Next.js 15, TypeScript, and Tailwind CSS
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};