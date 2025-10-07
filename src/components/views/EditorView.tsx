'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, File, Folder, Plus, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { cn, generateId } from '@/lib/utils';
import type { FileNode, Project } from '@/types';
import { useApp } from '@/context/AppContext';

export const EditorView: React.FC = () => {
  const { state, updateProject, setPreviewOpen } = useApp();
  const { currentProject } = state;
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  if (!currentProject) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center py-12">
        <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
          <File className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No project selected
        </h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-md">
          Select a project from the projects page to start editing code.
        </p>
        <Button onClick={() => state.activeView = 'projects'}>
          Go to Projects
        </Button>
      </div>
    );
  }

  const handleFileSelect = (file: FileNode) => {
    if (file.type === 'file') {
      updateProject(currentProject.id, { activeFile: file });
    }
  };

  const handleFileContentChange = (content: string) => {
    if (!currentProject.activeFile) return;

    // Update the file content in the repository files
    const updateFileInTree = (files: FileNode[]): FileNode[] => {
      return files.map(file => {
        if (file.id === currentProject.activeFile!.id) {
          return { ...file, content };
        }
        if (file.children) {
          return { ...file, children: updateFileInTree(file.children) };
        }
        return file;
      });
    };

    const updatedFiles = updateFileInTree(currentProject.repository.files);
    updateProject(currentProject.id, {
      repository: {
        ...currentProject.repository,
        files: updatedFiles
      }
    });
  };

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const renderFileTree = (files: FileNode[], level: number = 0) => {
    return files.map((file) => {
      const isExpanded = expandedFolders.has(file.id);
      const isActive = currentProject.activeFile?.id === file.id;

      if (file.type === 'directory') {
        return (
          <div key={file.id}>
            <div
              className={cn(
                "flex items-center gap-2 px-2 py-1 cursor-pointer hover:bg-muted rounded",
                "transition-colors duration-200"
              )}
              style={{ paddingLeft: `${level * 12 + 8}px` }}
              onClick={() => toggleFolder(file.id)}
            >
              <motion.div
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronRight className="h-3 w-3 text-muted-foreground" />
              </motion.div>
              <Folder className={cn(
                "h-4 w-4",
                isExpanded ? "text-blue-500" : "text-muted-foreground"
              )} />
              <span className="text-sm text-foreground">{file.name}</span>
            </div>
            {isExpanded && file.children && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {renderFileTree(file.children, level + 1)}
              </motion.div>
            )}
          </div>
        );
      }

      return (
        <div
          key={file.id}
          className={cn(
            "flex items-center gap-2 px-2 py-1 cursor-pointer hover:bg-muted rounded",
            "transition-colors duration-200",
            isActive && "bg-accent text-accent-foreground"
          )}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
          onClick={() => handleFileSelect(file)}
        >
          <div className="w-3" />
          <File className={cn(
            "h-4 w-4",
            isActive ? "text-primary" : "text-muted-foreground"
          )} />
          <span className="text-sm text-foreground">{file.name}</span>
        </div>
      );
    });
  };

  const createNewFile = () => {
    const newFile: FileNode = {
      id: generateId(),
      name: 'new-file.txt',
      type: 'file',
      path: '/new-file.txt',
      content: '',
      language: 'plaintext'
    };

    const updatedFiles = [...currentProject.repository.files, newFile];
    updateProject(currentProject.id, {
      repository: {
        ...currentProject.repository,
        files: updatedFiles
      }
    });
  };

  return (
    <div className="flex flex-col lg:flex-row h-full">
      {/* File Explorer */}
      <div className="w-full lg:w-80 border-r border-border bg-card">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Files</h2>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={createNewFile}
            className="mobile-touch-target"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <ScrollArea className="h-[calc(100%-57px)]">
          <div className="p-2">
            {renderFileTree(currentProject.repository.files)}
          </div>
        </ScrollArea>
      </div>

      {/* Code Editor */}
      <div className="flex-1 flex flex-col">
        {currentProject.activeFile ? (
          <>
            {/* Editor Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <File className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    {currentProject.activeFile.name}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {currentProject.activeFile.language}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewOpen(true)}
                  className="mobile-touch-target"
                >
                  Preview
                </Button>
                <Button variant="ghost" size="icon-sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Editor */}
            <div className="flex-1">
              <CodeEditor
                value={currentProject.activeFile.content || ''}
                onChange={handleFileContentChange}
                language={currentProject.activeFile.language}
                path={currentProject.activeFile.path}
                height="100%"
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
              <File className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No file selected
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Select a file from the file explorer to start editing code.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};