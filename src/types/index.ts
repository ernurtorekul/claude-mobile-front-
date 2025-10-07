import type { Session } from 'next-auth';

export interface User {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  githubAccessToken?: string;
}

export interface Repository {
  id: string;
  name: string;
  description?: string;
  owner: string;
  isPrivate: boolean;
  language?: string;
  updatedAt: string;
  files: FileNode[];
}

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'directory';
  path: string;
  content?: string;
  children?: FileNode[];
  language?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  code?: string;
  fileName?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  repository: Repository;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  activeFile?: FileNode;
}

export interface AppState {
  user: User | null;
  currentProject: Project | null;
  projects: Project[];
  isPreviewOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  activeView: 'projects' | 'chat' | 'editor' | 'preview' | 'settings';
}

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  theme?: 'light' | 'dark';
  readOnly?: boolean;
  height?: string;
  path?: string;
}

export interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
}

export interface PreviewFrameProps {
  html: string;
  css: string;
  js: string;
  isOpen: boolean;
  onClose: () => void;
}

export interface ResponsiveLayoutProps {
  children: React.ReactNode;
  user: User | null;
  onThemeToggle: () => void;
  currentTheme: 'light' | 'dark' | 'system';
  activeView: AppState['activeView'];
  onViewChange: (view: AppState['activeView']) => void;
}