import { create } from 'zustand';
import type { Agent, FlowData } from '../types';
import { agentApi } from '../services/api';

interface AgentState {
  agents: Agent[];
  currentAgent: Agent | null;
  loading: boolean;
  error: string | null;

  // Actions
  fetchAgents: () => Promise<void>;
  fetchAgent: (id: number) => Promise<void>;
  createAgent: (data: Partial<Agent>) => Promise<Agent>;
  updateAgent: (id: number, data: Partial<Agent>) => Promise<void>;
  deleteAgent: (id: number) => Promise<void>;
  deployAgent: (id: number) => Promise<void>;
  updateFlowData: (id: number, flowData: FlowData) => Promise<void>;
  setCurrentAgent: (agent: Agent | null) => void;
}

export const useAgentStore = create<AgentState>((set, get) => ({
  agents: [],
  currentAgent: null,
  loading: false,
  error: null,

  fetchAgents: async () => {
    set({ loading: true, error: null });
    try {
      const response = await agentApi.list();
      set({ agents: response.data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  fetchAgent: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await agentApi.get(id);
      set({ currentAgent: response.data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  createAgent: async (data: Partial<Agent>) => {
    set({ loading: true, error: null });
    try {
      const response = await agentApi.create(data as any);
      const newAgent = response.data;
      set((state) => ({
        agents: [...state.agents, newAgent],
        loading: false
      }));
      return newAgent;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateAgent: async (id: number, data: Partial<Agent>) => {
    set({ loading: true, error: null });
    try {
      const response = await agentApi.update(id, data);
      set((state) => ({
        agents: state.agents.map((a) => (a.id === id ? response.data : a)),
        currentAgent: state.currentAgent?.id === id ? response.data : state.currentAgent,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteAgent: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await agentApi.delete(id);
      set((state) => ({
        agents: state.agents.filter((a) => a.id !== id),
        currentAgent: state.currentAgent?.id === id ? null : state.currentAgent,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deployAgent: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await agentApi.deploy(id);
      set((state) => ({
        agents: state.agents.map((a) =>
          a.id === id ? { ...a, status: 'deployed' as const } : a
        ),
        currentAgent: state.currentAgent?.id === id
          ? { ...state.currentAgent, status: 'deployed' as const }
          : state.currentAgent,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateFlowData: async (id: number, flowData: FlowData) => {
    await get().updateAgent(id, { flow_data: flowData });
  },

  setCurrentAgent: (agent: Agent | null) => {
    set({ currentAgent: agent });
  },
}));
