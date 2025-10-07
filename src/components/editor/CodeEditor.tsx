'use client';

import React, { useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import { Copy, Check, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn, copyToClipboard, getLanguageFromFileName } from '@/lib/utils';
import type { CodeEditorProps } from '@/types';

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  theme = 'light',
  readOnly = false,
  height = '100%',
  path
}) => {
  const editorRef = useRef<any>(null);
  const [copied, setCopied] = useState(false);
  const [isEditorReady, setIsEditorReady] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    setIsEditorReady(true);

    // Configure editor options
    editor.updateOptions({
      fontSize: 14,
      fontFamily: 'JetBrains Mono, Monaco, Consolas, Courier New, monospace',
      lineNumbers: 'on',
      minimap: { enabled: window.innerWidth > 768 },
      wordWrap: 'on',
      automaticLayout: true,
      scrollBeyondLastLine: false,
      padding: { top: 16, bottom: 16 },
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      bracketPairColorization: { enabled: true },
      guides: {
        indentation: true,
        bracketPairs: true,
        bracketPairsHorizontal: false,
        highlightActiveIndentation: true
      },
      suggest: {
        showKeywords: true,
        showSnippets: true,
        showFunctions: true
      },
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false
      }
    });

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      // Save functionality
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyF, () => {
      // Find functionality
      monaco.editor.getEditors()[0]?.getAction('actions.find')?.run();
    });
  };

  const handleCopy = async () => {
    try {
      await copyToClipboard(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([value], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = path?.split('/').pop() || 'code.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onChange?.(content);
      };
      reader.readAsText(file);
    }
  };

  const editorLanguage = language || (path ? getLanguageFromFileName(path) : 'plaintext');
  const monacoTheme = theme === 'dark' ? 'vs-dark' : 'light';

  return (
    <Card className="relative h-full overflow-hidden">
      {/* Editor Toolbar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-2 bg-card/80 backdrop-blur-sm border-b">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-xs font-medium text-muted-foreground">
              {path?.split('/').pop() || 'Untitled'}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            {editorLanguage}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!readOnly && (
            <div className="relative">
              <input
                type="file"
                accept=".txt,.js,.jsx,.ts,.tsx,.py,.html,.css,.json,.md,.sql,.php,.java,.c,.cpp,.cs,.go,.rs,.swift,.kt,.rb,.sh,.yaml,.yml,.xml,.vue,.svelte"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button variant="ghost" size="icon-sm" className="mobile-touch-target">
                <Upload className="h-4 w-4" />
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleCopy}
            className="mobile-touch-target"
          >
            {copied ? (
              <Check className="h-4 w-4 text-success" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleDownload}
            className="mobile-touch-target"
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="h-full pt-10">
        <Editor
          height={height}
          language={editorLanguage}
          theme={monacoTheme}
          value={value}
          onChange={(val) => onChange?.(val || '')}
          onMount={handleEditorDidMount}
          loading={
            <div className="flex items-center justify-center h-full">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
              />
            </div>
          }
          options={{
            readOnly,
            domReadOnly: readOnly,
            contextmenu: !readOnly,
            codeLens: !readOnly,
                formatOnPaste: true,
            formatOnType: true,
            tabSize: 2,
            insertSpaces: true,
            detectIndentation: false,
            trimAutoWhitespace: true,
            renderFinalNewline: 'on'
          }}
        />
      </div>

      {/* Editor Status Bar */}
      {isEditorReady && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-0 left-0 right-0 z-10 px-4 py-1 bg-card/80 backdrop-blur-sm border-t"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>Lines: {value.split('\n').length}</span>
              <span>Characters: {value.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-2 h-2 rounded-full",
                readOnly ? "bg-yellow-500" : "bg-green-500"
              )} />
              <span>{readOnly ? 'Read-only' : 'Editable'}</span>
            </div>
          </div>
        </motion.div>
      )}
    </Card>
  );
};