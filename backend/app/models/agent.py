from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class AgentStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    INACTIVE = "inactive"
    DEPLOYED = "deployed"


class LLMProvider(str, enum.Enum):
    OPENAI = "openai"
    GEMINI = "gemini"
    ANTHROPIC = "anthropic"
    LOCAL = "local"


class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    status = Column(String(50), default=AgentStatus.DRAFT)

    # LLM Configuration
    llm_provider = Column(String(50), default=LLMProvider.OPENAI)
    llm_model = Column(String(100), default="gpt-3.5-turbo")
    temperature = Column(String(10), default="0.7")
    max_tokens = Column(Integer, default=2000)

    # Flow configuration (stores React Flow data)
    flow_data = Column(JSON, default=dict)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    prompts = relationship("Prompt", back_populates="agent", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="agent", cascade="all, delete-orphan")
    api_connections = relationship("APIConnection", back_populates="agent", cascade="all, delete-orphan")
    knowledge_bases = relationship("KnowledgeBase", back_populates="agent", cascade="all, delete-orphan")


class Prompt(Base):
    __tablename__ = "prompts"

    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    name = Column(String(255), nullable=False)
    prompt_type = Column(String(50), default="system")  # system, user, assistant
    content = Column(Text, nullable=False)
    placeholders = Column(JSON, default=list)  # List of placeholder variables
    is_active = Column(Boolean, default=True)
    order = Column(Integer, default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    agent = relationship("Agent", back_populates="prompts")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    session_id = Column(String(255), unique=True, index=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    agent = relationship("Agent", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    role = Column(String(50), nullable=False)  # user, assistant, system
    content = Column(Text, nullable=False)
    metadata = Column(JSON, default=dict)  # For storing additional info like tokens used

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    session = relationship("ChatSession", back_populates="messages")


class APIConnection(Base):
    __tablename__ = "api_connections"

    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text)

    # API Configuration
    base_url = Column(String(500), nullable=False)
    auth_type = Column(String(50), default="none")  # none, api_key, bearer, basic
    auth_config = Column(JSON, default=dict)  # Encrypted auth details
    headers = Column(JSON, default=dict)

    # Available endpoints
    endpoints = Column(JSON, default=list)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    agent = relationship("Agent", back_populates="api_connections")


class KnowledgeBase(Base):
    __tablename__ = "knowledge_bases"

    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text)

    # Database connection for RAG
    connection_type = Column(String(50), default="chromadb")  # chromadb, pinecone, postgres
    connection_config = Column(JSON, default=dict)
    collection_name = Column(String(255))

    # Document tracking
    document_count = Column(Integer, default=0)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    agent = relationship("Agent", back_populates="knowledge_bases")


class RouterConfig(Base):
    __tablename__ = "router_configs"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)

    # Routing rules
    intent_patterns = Column(JSON, default=list)  # Patterns for intent matching
    blocked_patterns = Column(JSON, default=list)  # Malicious/sensitive patterns
    default_agent_id = Column(Integer, ForeignKey("agents.id"), nullable=True)

    # Agent mappings
    agent_mappings = Column(JSON, default=dict)  # intent -> agent_id mapping

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
