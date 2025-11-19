from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


# Agent Schemas
class AgentBase(BaseModel):
    name: str
    description: Optional[str] = None
    llm_provider: str = "openai"
    llm_model: str = "gpt-3.5-turbo"
    temperature: str = "0.7"
    max_tokens: int = 2000


class AgentCreate(AgentBase):
    pass


class AgentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    llm_provider: Optional[str] = None
    llm_model: Optional[str] = None
    temperature: Optional[str] = None
    max_tokens: Optional[int] = None
    flow_data: Optional[Dict[str, Any]] = None


class AgentResponse(AgentBase):
    id: int
    status: str
    flow_data: Dict[str, Any] = {}
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Prompt Schemas
class PromptBase(BaseModel):
    name: str
    prompt_type: str = "system"
    content: str
    placeholders: List[str] = []
    is_active: bool = True
    order: int = 0


class PromptCreate(PromptBase):
    agent_id: int


class PromptUpdate(BaseModel):
    name: Optional[str] = None
    prompt_type: Optional[str] = None
    content: Optional[str] = None
    placeholders: Optional[List[str]] = None
    is_active: Optional[bool] = None
    order: Optional[int] = None


class PromptResponse(PromptBase):
    id: int
    agent_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Chat Schemas
class ChatMessageBase(BaseModel):
    role: str
    content: str


class ChatMessageCreate(ChatMessageBase):
    pass


class ChatMessageResponse(ChatMessageBase):
    id: int
    created_at: datetime
    metadata: Dict[str, Any] = {}

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    context: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    response: str
    session_id: str
    metadata: Dict[str, Any] = {}


# API Connection Schemas
class APIEndpoint(BaseModel):
    name: str
    method: str = "GET"
    path: str
    description: Optional[str] = None
    parameters: List[Dict[str, Any]] = []


class APIConnectionBase(BaseModel):
    name: str
    description: Optional[str] = None
    base_url: str
    auth_type: str = "none"
    auth_config: Dict[str, Any] = {}
    headers: Dict[str, str] = {}
    endpoints: List[APIEndpoint] = []


class APIConnectionCreate(APIConnectionBase):
    agent_id: int


class APIConnectionResponse(APIConnectionBase):
    id: int
    agent_id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Knowledge Base Schemas
class KnowledgeBaseBase(BaseModel):
    name: str
    description: Optional[str] = None
    connection_type: str = "chromadb"
    connection_config: Dict[str, Any] = {}
    collection_name: Optional[str] = None


class KnowledgeBaseCreate(KnowledgeBaseBase):
    agent_id: int


class KnowledgeBaseResponse(KnowledgeBaseBase):
    id: int
    agent_id: int
    document_count: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Router Schemas
class RouterConfigBase(BaseModel):
    name: str
    description: Optional[str] = None
    intent_patterns: List[Dict[str, Any]] = []
    blocked_patterns: List[str] = []
    default_agent_id: Optional[int] = None
    agent_mappings: Dict[str, int] = {}


class RouterConfigCreate(RouterConfigBase):
    pass


class RouterConfigResponse(RouterConfigBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class RouteRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None


class RouteResponse(BaseModel):
    agent_id: int
    intent: str
    confidence: float
    blocked: bool = False
    block_reason: Optional[str] = None


# Flow Schemas (for drag-drop builder)
class FlowNode(BaseModel):
    id: str
    type: str
    position: Dict[str, float]
    data: Dict[str, Any]


class FlowEdge(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None


class FlowData(BaseModel):
    nodes: List[FlowNode] = []
    edges: List[FlowEdge] = []


# LLM Provider Schemas
class LLMProviderConfig(BaseModel):
    provider: str
    model: str
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    temperature: float = 0.7
    max_tokens: int = 2000
