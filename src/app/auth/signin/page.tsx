'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { signIn } from 'next-auth/react';
import { Github, Code2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SignInPage() {
  const isGitHubConfigured = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID &&
                            process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID !== 'your_github_client_id_here';

  const handleGithubSignIn = () => {
    if (!isGitHubConfigured) {
      alert('GitHub OAuth is not configured. Please check the setup instructions.');
      return;
    }
    signIn('github', { callbackUrl: '/' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="text-center">
          <CardHeader className="space-y-4">
            <div className="flex justify-center">
              <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-2xl">
                <Code2 className="h-8 w-8" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">
              AI Coding Assistant
            </CardTitle>
            <CardDescription className="text-base">
              Connect your GitHub account to start coding with AI assistance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="text-left p-4 bg-muted rounded-lg">
                <h3 className="font-semibold text-sm mb-2">What you'll get:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• AI-powered code generation</li>
                  <li>• Real-time code preview</li>
                  <li>• Project management</li>
                  <li>• Monaco editor integration</li>
                  <li>• Mobile-friendly interface</li>
                </ul>
              </div>

              <div className="text-left p-4 bg-muted rounded-lg">
                <h3 className="font-semibold text-sm mb-2">Required permissions:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Read your profile information</li>
                  <li>• Access your email address</li>
                  <li>• Access your repositories (for future features)</li>
                </ul>
              </div>
            </div>

            <Button
              onClick={handleGithubSignIn}
              className="w-full h-12 mobile-touch-target"
              size="lg"
              variant={isGitHubConfigured ? "default" : "outline"}
            >
              <Github className="h-5 w-5 mr-2" />
              {isGitHubConfigured ? "Continue with GitHub" : "GitHub OAuth Not Configured"}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>

            {!isGitHubConfigured && (
              <div className="text-left p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="font-semibold text-sm mb-2 text-yellow-800">Setup Required:</h3>
                <ol className="text-xs text-yellow-700 space-y-1 list-decimal list-inside">
                  <li>Go to <a href="https://github.com/settings/applications/new" target="_blank" rel="noopener noreferrer" className="underline">GitHub OAuth Apps</a></li>
                  <li>Create a new OAuth App with:
                    <ul className="ml-4 mt-1 space-y-1">
                      <li>• Homepage: http://localhost:3000</li>
                      <li>• Callback: http://localhost:3000/api/auth/callback/github</li>
                    </ul>
                  </li>
                  <li>Copy Client ID and Secret to .env.local</li>
                  <li>Restart the development server</li>
                </ol>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              By signing in, you agree to our terms of service and privacy policy.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}