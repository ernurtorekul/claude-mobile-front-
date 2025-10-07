'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, RefreshCw, Smartphone, Tablet, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { PreviewFrameProps } from '@/types';

type ViewportSize = 'mobile' | 'tablet' | 'desktop';

const viewportSizes: Record<ViewportSize, { width: string; height: string; label: string }> = {
  mobile: { width: '375px', height: '667px', label: 'Mobile' },
  tablet: { width: '768px', height: '1024px', label: 'Tablet' },
  desktop: { width: '100%', height: '100%', label: 'Desktop' }
};

export const PreviewFrame: React.FC<PreviewFrameProps> = ({
  html,
  css,
  js,
  isOpen,
  onClose
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [viewportSize, setViewportSize] = useState<ViewportSize>('desktop');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Combine HTML, CSS, and JS into a single document
  const generatePreviewHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Preview</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
        }

        ${css}
    </style>
</head>
<body>
    ${html}

    <script>
        // Error handling
        window.addEventListener('error', function(e) {
            window.parent.postMessage({
                type: 'preview-error',
                error: e.message
            }, '*');
        });

        // Prevent console errors from breaking the preview
        const originalConsoleError = console.error;
        console.error = function(...args) {
            originalConsoleError.apply(console, args);
            window.parent.postMessage({
                type: 'preview-console-error',
                error: args.join(' ')
            }, '*');
        };

        ${js}
    </script>
</body>
</html>`;
  };

  const refreshPreview = () => {
    setIsLoading(true);
    setError(null);

    if (iframeRef.current) {
      const iframe = iframeRef.current;
      const newContent = generatePreviewHTML();

      // Create a blob URL for the content
      const blob = new Blob([newContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);

      iframe.src = url;

      // Clean up the blob URL after a short delay
      setTimeout(() => {
        URL.revokeObjectURL(url);
        setIsLoading(false);
      }, 1000);
    }
  };

  useEffect(() => {
    if (isOpen && html) {
      refreshPreview();
    }
  }, [html, css, js, isOpen]);

  // Listen for messages from the iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'preview-error') {
        setError(event.data.error);
        setIsLoading(false);
      } else if (event.data.type === 'preview-console-error') {
        console.warn('Preview console error:', event.data.error);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleOpenInNewTab = () => {
    const newContent = generatePreviewHTML();
    const blob = new Blob([newContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const currentViewport = viewportSizes[viewportSize];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="flex flex-col h-full p-4 md:p-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold">Preview</h2>
                {error && (
                  <div className="text-sm text-destructive">
                    Error: {error}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Viewport Size Controls */}
                <div className="hidden md:flex items-center bg-muted rounded-lg p-1">
                  {(Object.keys(viewportSizes) as ViewportSize[]).map((size) => {
                    const Icon = size === 'mobile' ? Smartphone : size === 'tablet' ? Tablet : Monitor;
                    return (
                      <Button
                        key={size}
                        variant={viewportSize === size ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => setViewportSize(size)}
                        className="h-8 px-3"
                      >
                        <Icon className="h-4 w-4 mr-2" />
                        {viewportSizes[size].label}
                      </Button>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={refreshPreview}
                  disabled={isLoading}
                  className="mobile-touch-target"
                >
                  <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
                </Button>

                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleOpenInNewTab}
                  className="mobile-touch-target"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onClose}
                  className="mobile-touch-target"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Preview Content */}
            <Card className="flex-1 overflow-hidden">
              <div className="flex items-center justify-center h-full p-4 bg-muted/20">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full mb-3"
                    />
                    <p className="text-sm text-muted-foreground">Loading preview...</p>
                  </div>
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div
                      className={cn(
                        "bg-white rounded-lg shadow-lg overflow-hidden border",
                        viewportSize === 'desktop' && "w-full h-full",
                        viewportSize !== 'desktop' && "mx-auto"
                      )}
                      style={
                        viewportSize !== 'desktop'
                          ? {
                              width: currentViewport.width,
                              height: currentViewport.height,
                              maxHeight: 'calc(100vh - 200px)',
                              maxWidth: '100%'
                            }
                          : {}
                      }
                    >
                      <iframe
                        ref={iframeRef}
                        className="w-full h-full"
                        title="Preview"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
                        loading="eager"
                      />
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Mobile Viewport Controls */}
            <div className="md:hidden mt-4 flex items-center justify-center bg-muted rounded-lg p-1">
              {(Object.keys(viewportSizes) as ViewportSize[]).map((size) => {
                const Icon = size === 'mobile' ? Smartphone : size === 'tablet' ? Tablet : Monitor;
                return (
                  <Button
                    key={size}
                    variant={viewportSize === size ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewportSize(size)}
                    className="h-8 px-3 flex-1"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="ml-1 text-xs">{viewportSizes[size].label}</span>
                  </Button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};