'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Eye, Code, Smartphone, Tablet, Monitor, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PreviewFrame } from '@/components/preview/PreviewFrame';
import { getLanguageFromFileName, cn } from '@/lib/utils';
import type { FileNode } from '@/types';
import { useApp } from '@/context/AppContext';

type ViewportSize = 'mobile' | 'tablet' | 'desktop';

const viewportSizes: Record<ViewportSize, { width: string; label: string }> = {
  mobile: { width: '375px', label: 'Mobile' },
  tablet: { width: '768px', label: 'Tablet' },
  desktop: { width: '100%', label: 'Desktop' }
};

export const PreviewView: React.FC = () => {
  const { state, setPreviewOpen } = useApp();
  const { currentProject } = state;
  const [viewportSize, setViewportSize] = useState<ViewportSize>('desktop');
  const [previewMode, setPreviewMode] = useState<'preview' | 'code'>('preview');

  // Extract HTML, CSS, and JS from project files
  const { html, css, js } = useMemo(() => {
    if (!currentProject) {
      return { html: '', css: '', js: '' };
    }

    let htmlContent = '';
    let cssContent = '';
    let jsContent = '';

    const processFile = (file: FileNode) => {
      if (!file.content) return;

      const language = getLanguageFromFileName(file.name);

      if (language === 'html' || file.name.endsWith('.html')) {
        htmlContent = file.content;
      } else if (language === 'css' || file.name.endsWith('.css')) {
        cssContent += `\n/* ${file.name} */\n${file.content}\n`;
      } else if (language === 'javascript' || language === 'typescript') {
        jsContent += `\n// ${file.name}\n${file.content}\n`;
      }
    };

    const processFiles = (files: FileNode[]) => {
      files.forEach(file => {
        if (file.type === 'file') {
          processFile(file);
        } else if (file.children) {
          processFiles(file.children);
        }
      });
    };

    processFiles(currentProject.repository.files);

    // If no HTML file found, create a basic one
    if (!htmlContent) {
      htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${currentProject.name}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #333;
            margin-bottom: 20px;
        }
        .preview-placeholder {
            text-align: center;
            color: #666;
            padding: 60px 20px;
            border: 2px dashed #ddd;
            border-radius: 8px;
        }
        ${cssContent}
    </style>
</head>
<body>
    <div class="container">
        <h1>${currentProject.name}</h1>
        <div class="preview-placeholder">
            <h2>🚀 Preview</h2>
            <p>This is a preview of your project.</p>
            <p>Add HTML, CSS, and JavaScript files to see them rendered here.</p>
        </div>
    </div>
    <script>
        ${jsContent}
    </script>
</body>
</html>`;
      cssContent = '';
      jsContent = '';
    }

    return { html: htmlContent, css: cssContent, js: jsContent };
  }, [currentProject]);

  if (!currentProject) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center py-12">
        <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
          <Eye className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No project selected
        </h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-md">
          Select a project to preview your code in action.
        </p>
        <Button onClick={() => state.activeView = 'projects'}>
          Go to Projects
        </Button>
      </div>
    );
  }

  const handleOpenInNewTab = () => {
    setPreviewOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Eye className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Preview</h2>
            <p className="text-sm text-muted-foreground">
              {currentProject.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-muted rounded-lg p-1 mr-2">
            <Button
              variant={previewMode === 'preview' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setPreviewMode('preview')}
              className="h-7 px-3"
            >
              <Eye className="h-3 w-3 mr-1" />
              Preview
            </Button>
            <Button
              variant={previewMode === 'code' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setPreviewMode('code')}
              className="h-7 px-3"
            >
              <Code className="h-3 w-3 mr-1" />
              Code
            </Button>
          </div>

          {/* Viewport Size Controls */}
          {previewMode === 'preview' && (
            <div className="hidden sm:flex items-center bg-muted rounded-lg p-1 mr-2">
              {(Object.keys(viewportSizes) as ViewportSize[]).map((size) => {
                const Icon = size === 'mobile' ? Smartphone : size === 'tablet' ? Tablet : Monitor;
                return (
                  <Button
                    key={size}
                    variant={viewportSize === size ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewportSize(size)}
                    className="h-7 px-3"
                  >
                    <Icon className="h-3 w-3 mr-1" />
                    {viewportSizes[size].label}
                  </Button>
                );
              })}
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenInNewTab}
            className="mobile-touch-target"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Open
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4">
        {previewMode === 'preview' ? (
          <div className="flex items-center justify-center h-full">
            <div
              className={cn(
                "bg-white rounded-lg shadow-lg overflow-hidden border",
                viewportSize === 'desktop' && "w-full h-full",
                viewportSize !== 'desktop' && "mx-auto"
              )}
              style={
                viewportSize !== 'desktop'
                  ? {
                      width: viewportSizes[viewportSize].width,
                      maxHeight: 'calc(100vh - 200px)',
                      maxWidth: '100%'
                    }
                  : {}
              }
            >
              <iframe
                srcDoc={html}
                className="w-full h-full"
                title="Preview"
                sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
                loading="eager"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
            {/* HTML */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">HTML</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <ScrollArea className="h-full">
                  <pre className="text-xs font-mono bg-muted p-3 rounded">
                    <code>{html}</code>
                  </pre>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* CSS */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">CSS</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <ScrollArea className="h-full">
                  <pre className="text-xs font-mono bg-muted p-3 rounded">
                    <code>{css || '/* No CSS files found */'}</code>
                  </pre>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* JavaScript */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">JavaScript</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <ScrollArea className="h-full">
                  <pre className="text-xs font-mono bg-muted p-3 rounded">
                    <code>{js || '// No JavaScript files found'}</code>
                  </pre>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Mobile Viewport Controls */}
      {previewMode === 'preview' && (
        <div className="sm:hidden p-4 pt-0">
          <div className="flex items-center bg-muted rounded-lg p-1">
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
        </div>
      )}

      {/* Preview Frame Modal */}
      <PreviewFrame
        html={html}
        css={css}
        js={js}
        isOpen={state.isPreviewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
};