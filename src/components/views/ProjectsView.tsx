'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  Plus,
  Search,
  MoreHorizontal,
  Clock,
  GitBranch,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn, formatDate, generateId } from '@/lib/utils';
import type { Project } from '@/types';
import { useApp } from '@/context/AppContext';

export const ProjectsView: React.FC = () => {
  const { state, setCurrentProject, setActiveView, deleteProject, addProject } = useApp();
  const { projects, currentProject, user } = state;
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [repositoryName, setRepositoryName] = useState('');
  const [language, setLanguage] = useState('TypeScript');

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProjectSelect = (project: Project) => {
    setCurrentProject(project);
    setActiveView('editor');
  };

  const handleCreateProject = async () => {
    if (!projectName.trim() || !repositoryName.trim()) {
      return;
    }

    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/projects', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${user?.githubAccessToken}`,
      //   },
      //   body: JSON.stringify({
      //     name: projectName,
      //     description: projectDescription,
      //     repositoryName,
      //     language,
      //   }),
      // });
      // const newProject = await response.json();

      // For now, create a local project structure
      const newProject: Project = {
        id: generateId(),
        name: projectName,
        description: projectDescription || `A coding project for ${repositoryName}`,
        repository: {
          id: generateId(),
          name: repositoryName,
          owner: user?.name || 'user',
          isPrivate: false,
          language: language,
          updatedAt: new Date().toISOString(),
          files: [
            {
              id: generateId(),
              name: 'README.md',
              type: 'file',
              path: '/README.md',
              content: `# ${projectName}\n\n${projectDescription || `A coding project for ${repositoryName}`}\n\n## Getting Started\n\nStart building your project with AI assistance!\n\n## Tech Stack\n\n- **Language**: ${language}\n\n## Features\n\n- AI-powered code generation\n- Real-time preview\n- Modern development experience\n\n---\n*Created with AI Coding Assistant*`,
              language: 'markdown'
            },
            {
              id: generateId(),
              name: language === 'TypeScript' || language === 'JavaScript' ? 'src' : 'app',
              type: 'directory',
              path: language === 'TypeScript' || language === 'JavaScript' ? '/src' : '/app',
              children: [
                {
                  id: generateId(),
                  name: language === 'TypeScript' ? 'index.ts' : language === 'JavaScript' ? 'index.js' : 'index.html',
                  type: 'file',
                  path: language === 'TypeScript' || language === 'JavaScript'
                    ? (language === 'TypeScript' ? '/src/index.ts' : '/src/index.js')
                    : '/app/index.html',
                  content: language === 'TypeScript'
                    ? `// ${projectName} - Main entry point\nconsole.log('Welcome to ${projectName}');`
                    : language === 'JavaScript'
                    ? `// ${projectName} - Main entry point\nconsole.log('Welcome to ${projectName}');`
                    : `<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>${projectName}</title>\n</head>\n<body>\n    <h1>Welcome to ${projectName}</h1>\n    <p>Start building your project with AI assistance!</p>\n</body>\n</html>`,
                  language: language.toLowerCase() === 'typescript' ? 'typescript' : language.toLowerCase() === 'javascript' ? 'javascript' : 'html'
                }
              ]
            }
          ]
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [],
        activeFile: undefined
      };

      addProject(newProject);
      setCurrentProject(newProject);
      setActiveView('chat'); // Redirect to chat for vibecoding experience

      // Reset form
      setProjectName('');
      setProjectDescription('');
      setRepositoryName('');
      setLanguage('TypeScript');
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const resetForm = () => {
    setProjectName('');
    setProjectDescription('');
    setRepositoryName('');
    setLanguage('TypeScript');
    setIsCreateDialogOpen(false);
  };

  const handleDeleteProject = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project?')) {
      deleteProject(projectId);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 border-b">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground">
            Manage your coding projects and repositories
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="mobile-touch-target">
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">Project Name *</Label>
                <Input
                  id="project-name"
                  placeholder="My Awesome Project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="repository-name">Repository Name *</Label>
                <Input
                  id="repository-name"
                  placeholder="my-awesome-project"
                  value={repositoryName}
                  onChange={(e) => setRepositoryName(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  This will be used as your GitHub repository name
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="A brief description of your project"
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="TypeScript">TypeScript</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="Python">Python</option>
                  <option value="HTML">HTML</option>
                  <option value="CSS">CSS</option>
                  <option value="React">React</option>
                  <option value="Vue">Vue</option>
                  <option value="Angular">Angular</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateProject}
                  disabled={!projectName.trim() || !repositoryName.trim()}
                >
                  Create Project
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search Bar */}
      <div className="p-6 pb-0">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <ScrollArea className="flex-1 p-6">
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
              <FolderOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {searchQuery ? 'No projects found' : 'No projects yet'}
            </h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md">
              {searchQuery
                ? 'Try adjusting your search terms to find what you\'re looking for.'
                : 'Create your first project to start coding with AI assistance.'
              }
            </p>
            {!searchQuery && (
              <Button onClick={handleCreateProject}>
                <Plus className="h-4 w-4 mr-2" />
                Create Project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="h-full"
              >
                <Card
                  className={cn(
                    "cursor-pointer hover:shadow-md transition-all duration-200 group h-full flex flex-col",
                    currentProject?.id === project.id && "ring-2 ring-primary"
                  )}
                  onClick={() => handleProjectSelect(project)}
                >
                  <CardHeader className="pb-3 flex-shrink-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 text-primary rounded-lg flex-shrink-0">
                          <FolderOpen className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="text-base truncate font-semibold leading-tight">
                            {project.name}
                          </CardTitle>
                          <CardDescription className="text-xs truncate mt-1">
                            {project.repository.owner}/{project.repository.name}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 h-8 w-8"
                        onClick={(e) => handleDeleteProject(project.id, e)}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground mb-4 overflow-hidden" style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}>
                      {project.description}
                    </p>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span>{project.repository.language}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{formatDate(project.updatedAt, 'short')}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-3 border-t">
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {project.repository.files.length} files
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1">
                          {/* Mock user avatars */}
                          {[1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="w-5 h-5 rounded-full bg-muted border border-background flex items-center justify-center"
                            >
                              <span className="text-xs text-muted-foreground">
                                {String.fromCharCode(65 + i)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};