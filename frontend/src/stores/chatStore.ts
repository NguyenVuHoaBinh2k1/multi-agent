import { create } from 'zustand';
import type { ChatMessage } from '../types';
import { chatApi } from '../services/api';

interface ChatState {
  messages: ChatMessage[];
  sessionId: string | null;
  loading: boolean;
  error: string | null;

  // Actions
  sendMessage: (agentId: number, message: string, context?: Record<string, any>) => Promise<void>;
  loadHistory: (agentId: number, sessionId: string) => Promise<void>;
  clearChat: () => void;
  setSessionId: (sessionId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  sessionId: null,
  loading: false,
  error: null,

  sendMessage: async (agentId: number, message: string, context?: Record<string, any>) => {
    const { sessionId } = get();

    // Add user message to UI immediately
    const userMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      loading: true,
      error: null,
    }));

    try {
      const response = await chatApi.send(agentId, {
        message,
        session_id: sessionId || undefined,
        context,
      });

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.data.response,
        created_at: new Date().toISOString(),
        metadata: response.data.metadata,
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        sessionId: response.data.session_id,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  loadHistory: async (agentId: number, sessionId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await chatApi.getHistory(agentId, sessionId);
      set({
        messages: response.data,
        sessionId,
        loading: false,
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  clearChat: () => {
    set({ messages: [], sessionId: null, error: null });
  },

  setSessionId: (sessionId: string) => {
    set({ sessionId });
  },
}));
