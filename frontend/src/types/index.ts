// Agent Types
export interface Agent {
  id: number;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'inactive' | 'deployed';
  llm_provider: string;
  llm_model: string;
  temperature: string;
  max_tokens: number;
  flow_data: FlowData;
  created_at: string;
  updated_at?: string;
}

export interface AgentCreate {
  name: string;
  description?: string;
  llm_provider?: string;
  llm_model?: string;
  temperature?: string;
  max_tokens?: number;
}

// Flow Types
export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, any>;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface FlowData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

// Prompt Types
export interface Prompt {
  id: number;
  agent_id: number;
  name: string;
  prompt_type: 'system' | 'user' | 'assistant';
  content: string;
  placeholders: string[];
  is_active: boolean;
  order: number;
  created_at: string;
}

export interface PromptCreate {
  name: string;
  prompt_type?: string;
  content: string;
  placeholders?: string[];
  is_active?: boolean;
  order?: number;
}

// Chat Types
export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
  metadata?: Record<string, any>;
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  context?: Record<string, any>;
}

export interface ChatResponse {
  response: string;
  session_id: string;
  metadata?: Record<string, any>;
}

// API Connection Types
export interface APIEndpoint {
  name: string;
  method: string;
  path: string;
  description?: string;
  parameters?: Record<string, any>[];
}

export interface APIConnection {
  id: number;
  agent_id: number;
  name: string;
  description?: string;
  base_url: string;
  auth_type: string;
  auth_config: Record<string, any>;
  headers: Record<string, string>;
  endpoints: APIEndpoint[];
  is_active: boolean;
  created_at: string;
}

// Knowledge Base Types
export interface KnowledgeBase {
  id: number;
  agent_id: number;
  name: string;
  description?: string;
  connection_type: string;
  connection_config: Record<string, any>;
  collection_name?: string;
  document_count: number;
  is_active: boolean;
  created_at: string;
}

// Router Types
export interface RouterConfig {
  id: number;
  name: string;
  description?: string;
  intent_patterns: Record<string, any>[];
  blocked_patterns: string[];
  default_agent_id?: number;
  agent_mappings: Record<string, number>;
  is_active: boolean;
  created_at: string;
}

// Provider Types
export interface LLMProvider {
  id: string;
  name: string;
  models: string[];
}
