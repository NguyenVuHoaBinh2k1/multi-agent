import axios from 'axios';
import type {
  Agent, AgentCreate, Prompt, PromptCreate,
  ChatRequest, ChatResponse, ChatMessage,
  APIConnection, KnowledgeBase, RouterConfig, LLMProvider
} from '../types';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Agent APIs
export const agentApi = {
  list: () => api.get<Agent[]>('/agents'),
  get: (id: number) => api.get<Agent>(`/agents/${id}`),
  create: (data: AgentCreate) => api.post<Agent>('/agents', data),
  update: (id: number, data: Partial<Agent>) => api.put<Agent>(`/agents/${id}`, data),
  delete: (id: number) => api.delete(`/agents/${id}`),
  deploy: (id: number) => api.post(`/agents/${id}/deploy`),
};

// Prompt APIs
export const promptApi = {
  list: (agentId: number) => api.get<Prompt[]>(`/agents/${agentId}/prompts`),
  create: (agentId: number, data: PromptCreate) =>
    api.post<Prompt>(`/agents/${agentId}/prompts`, { ...data, agent_id: agentId }),
  update: (agentId: number, promptId: number, data: Partial<Prompt>) =>
    api.put<Prompt>(`/agents/${agentId}/prompts/${promptId}`, data),
  delete: (agentId: number, promptId: number) =>
    api.delete(`/agents/${agentId}/prompts/${promptId}`),
};

// Chat APIs
export const chatApi = {
  send: (agentId: number, data: ChatRequest) =>
    api.post<ChatResponse>(`/agents/${agentId}/chat`, data),
  getHistory: (agentId: number, sessionId: string) =>
    api.get<ChatMessage[]>(`/agents/${agentId}/chat/${sessionId}/history`),
  deleteSession: (agentId: number, sessionId: string) =>
    api.delete(`/agents/${agentId}/chat/${sessionId}`),
};

// API Connection APIs
export const apiConnectionApi = {
  list: (agentId: number) => api.get<APIConnection[]>(`/agents/${agentId}/api-connections`),
  create: (agentId: number, data: Partial<APIConnection>) =>
    api.post<APIConnection>(`/agents/${agentId}/api-connections`, { ...data, agent_id: agentId }),
};

// Knowledge Base APIs
export const knowledgeBaseApi = {
  list: (agentId: number) => api.get<KnowledgeBase[]>(`/agents/${agentId}/knowledge-bases`),
  create: (agentId: number, data: Partial<KnowledgeBase>) =>
    api.post<KnowledgeBase>(`/agents/${agentId}/knowledge-bases`, { ...data, agent_id: agentId }),
};

// Router APIs
export const routerApi = {
  list: () => api.get<RouterConfig[]>('/router'),
  create: (data: Partial<RouterConfig>) => api.post<RouterConfig>('/router', data),
  get: (id: number) => api.get<RouterConfig>(`/router/${id}`),
  route: (configId: number, message: string) =>
    api.post(`/router/${configId}/route`, { message }),
};

// Provider APIs
export const providerApi = {
  list: () => api.get<{ providers: LLMProvider[] }>('/providers'),
};

export default api;
