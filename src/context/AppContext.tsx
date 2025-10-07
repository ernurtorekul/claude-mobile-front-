'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import type { AppState, User, Project, ChatMessage } from '@/types';

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_CURRENT_PROJECT'; payload: Project | null }
  | { type: 'SET_PROJECTS'; payload: Project[] }
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: { id: string; updates: Partial<Project> } }
  | { type: 'DELETE_PROJECT'; payload: string }
  | { type: 'ADD_MESSAGE'; payload: { projectId: string; message: ChatMessage } }
  | { type: 'SET_PREVIEW_OPEN'; payload: boolean }
  | { type: 'SET_ACTIVE_VIEW'; payload: AppState['activeView'] }
  | { type: 'RESET_STATE' };

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Convenience methods
  setUser: (user: User | null) => void;
  setCurrentProject: (project: Project | null) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addMessage: (projectId: string, message: ChatMessage) => void;
  setPreviewOpen: (open: boolean) => void;
  setActiveView: (view: AppState['activeView']) => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

const initialState: AppState = {
  user: null,
  currentProject: null,
  projects: [],
  isPreviewOpen: false,
  theme: 'system',
  activeView: 'projects',
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };

    case 'SET_CURRENT_PROJECT':
      return {
        ...state,
        currentProject: action.payload,
      };

    case 'SET_PROJECTS':
      return {
        ...state,
        projects: action.payload,
      };

    case 'ADD_PROJECT':
      return {
        ...state,
        projects: [action.payload, ...state.projects],
        currentProject: state.currentProject?.id === action.payload.id
          ? action.payload
          : state.currentProject,
      };

    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map(project =>
          project.id === action.payload.id
            ? { ...project, ...action.payload.updates }
            : project
        ),
        currentProject: state.currentProject?.id === action.payload.id
          ? { ...state.currentProject, ...action.payload.updates }
          : state.currentProject,
      };

    case 'DELETE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter(project => project.id !== action.payload),
        currentProject: state.currentProject?.id === action.payload
          ? null
          : state.currentProject,
      };

    case 'ADD_MESSAGE':
      return {
        ...state,
        projects: state.projects.map(project =>
          project.id === action.payload.projectId
            ? { ...project, messages: [...project.messages, action.payload.message] }
            : project
        ),
        currentProject: state.currentProject?.id === action.payload.projectId
          ? { ...state.currentProject, messages: [...state.currentProject.messages, action.payload.message] }
          : state.currentProject,
      };

    case 'SET_PREVIEW_OPEN':
      return {
        ...state,
        isPreviewOpen: action.payload,
      };

    case 'SET_ACTIVE_VIEW':
      return {
        ...state,
        activeView: action.payload,
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

interface AppProviderProps {
  children: React.ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const { data: session, status } = useSession();
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Handle authentication state
  useEffect(() => {
    if (status === 'authenticated' && session) {
      const user: User = {
        id: session.user?.id || session.user?.email || 'unknown',
        name: session.user?.name || null,
        email: session.user?.email || null,
        image: session.user?.image || null,
        githubAccessToken: session.accessToken,
      };
      dispatch({ type: 'SET_USER', payload: user });

      // Load user's projects from backend
      loadUserProjects(user);
    } else if (status === 'unauthenticated') {
      dispatch({ type: 'SET_USER', payload: null });
      dispatch({ type: 'SET_PROJECTS', payload: [] });
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: null });
    }
  }, [session, status]);

  // Load projects from API
  const loadUserProjects = async (user: User) => {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/projects', {
      //   headers: {
      //     'Authorization': `Bearer ${user.githubAccessToken}`,
      //   },
      // });
      // const projects = await response.json();

      // For now, initialize with empty projects
      dispatch({ type: 'SET_PROJECTS', payload: [] });
    } catch (error) {
      console.error('Failed to load projects:', error);
      dispatch({ type: 'SET_PROJECTS', payload: [] });
    }
  };

  // Save state to localStorage whenever it changes
  useEffect(() => {
    try {
      const stateToSave = {
        projects: state.projects,
        activeView: state.activeView,
        // Don't save sensitive user data
      };
      localStorage.setItem('ai-coding-assistant-state', JSON.stringify(stateToSave));
    } catch (error) {
      console.warn('Failed to save state:', error);
    }
  }, [state.projects, state.activeView]);

  // Convenience methods
  const setUser = (user: User | null) => {
    dispatch({ type: 'SET_USER', payload: user });
  };

  const setCurrentProject = (project: Project | null) => {
    dispatch({ type: 'SET_CURRENT_PROJECT', payload: project });
  };

  const addProject = (project: Project) => {
    dispatch({ type: 'ADD_PROJECT', payload: project });
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    dispatch({ type: 'UPDATE_PROJECT', payload: { id, updates } });
  };

  const deleteProject = (id: string) => {
    dispatch({ type: 'DELETE_PROJECT', payload: id });
  };

  const addMessage = (projectId: string, message: ChatMessage) => {
    dispatch({ type: 'ADD_MESSAGE', payload: { projectId, message } });
  };

  const setPreviewOpen = (open: boolean) => {
    dispatch({ type: 'SET_PREVIEW_OPEN', payload: open });
  };

  const setActiveView = (view: AppState['activeView']) => {
    dispatch({ type: 'SET_ACTIVE_VIEW', payload: view });
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/auth/signin' });
  };

  const value: AppContextType = {
    state,
    dispatch,
    setUser,
    setCurrentProject,
    addProject,
    updateProject,
    deleteProject,
    addMessage,
    setPreviewOpen,
    setActiveView,
    signOut: handleSignOut,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};