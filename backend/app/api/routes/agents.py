from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.agent import Agent, Prompt, APIConnection, KnowledgeBase
from app.schemas.agent import (
    AgentCreate, AgentUpdate, AgentResponse,
    PromptCreate, PromptUpdate, PromptResponse,
    APIConnectionCreate, APIConnectionResponse,
    KnowledgeBaseCreate, KnowledgeBaseResponse
)

router = APIRouter()


# Agent CRUD
@router.get("/", response_model=List[AgentResponse])
def list_agents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all agents"""
    agents = db.query(Agent).offset(skip).limit(limit).all()
    return agents


@router.post("/", response_model=AgentResponse)
def create_agent(agent: AgentCreate, db: Session = Depends(get_db)):
    """Create a new agent"""
    db_agent = Agent(**agent.model_dump())
    db.add(db_agent)
    db.commit()
    db.refresh(db_agent)
    return db_agent


@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: int, db: Session = Depends(get_db)):
    """Get agent by ID"""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent


@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent(agent_id: int, agent_update: AgentUpdate, db: Session = Depends(get_db)):
    """Update an agent"""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    update_data = agent_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(agent, field, value)

    db.commit()
    db.refresh(agent)
    return agent


@router.delete("/{agent_id}")
def delete_agent(agent_id: int, db: Session = Depends(get_db)):
    """Delete an agent"""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    db.delete(agent)
    db.commit()
    return {"message": "Agent deleted successfully"}


@router.post("/{agent_id}/deploy")
def deploy_agent(agent_id: int, db: Session = Depends(get_db)):
    """Deploy an agent (change status to deployed)"""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent.status = "deployed"
    db.commit()
    return {"message": "Agent deployed successfully", "agent_id": agent_id}


# Prompts
@router.get("/{agent_id}/prompts", response_model=List[PromptResponse])
def list_prompts(agent_id: int, db: Session = Depends(get_db)):
    """List prompts for an agent"""
    prompts = db.query(Prompt).filter(Prompt.agent_id == agent_id).order_by(Prompt.order).all()
    return prompts


@router.post("/{agent_id}/prompts", response_model=PromptResponse)
def create_prompt(agent_id: int, prompt: PromptCreate, db: Session = Depends(get_db)):
    """Create a prompt for an agent"""
    # Verify agent exists
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    prompt_data = prompt.model_dump()
    prompt_data["agent_id"] = agent_id
    db_prompt = Prompt(**prompt_data)
    db.add(db_prompt)
    db.commit()
    db.refresh(db_prompt)
    return db_prompt


@router.put("/{agent_id}/prompts/{prompt_id}", response_model=PromptResponse)
def update_prompt(agent_id: int, prompt_id: int, prompt_update: PromptUpdate, db: Session = Depends(get_db)):
    """Update a prompt"""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id, Prompt.agent_id == agent_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")

    update_data = prompt_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(prompt, field, value)

    db.commit()
    db.refresh(prompt)
    return prompt


@router.delete("/{agent_id}/prompts/{prompt_id}")
def delete_prompt(agent_id: int, prompt_id: int, db: Session = Depends(get_db)):
    """Delete a prompt"""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id, Prompt.agent_id == agent_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")

    db.delete(prompt)
    db.commit()
    return {"message": "Prompt deleted successfully"}


# API Connections
@router.get("/{agent_id}/api-connections", response_model=List[APIConnectionResponse])
def list_api_connections(agent_id: int, db: Session = Depends(get_db)):
    """List API connections for an agent"""
    connections = db.query(APIConnection).filter(APIConnection.agent_id == agent_id).all()
    return connections


@router.post("/{agent_id}/api-connections", response_model=APIConnectionResponse)
def create_api_connection(agent_id: int, connection: APIConnectionCreate, db: Session = Depends(get_db)):
    """Create an API connection for an agent"""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    conn_data = connection.model_dump()
    conn_data["agent_id"] = agent_id
    db_connection = APIConnection(**conn_data)
    db.add(db_connection)
    db.commit()
    db.refresh(db_connection)
    return db_connection


# Knowledge Bases
@router.get("/{agent_id}/knowledge-bases", response_model=List[KnowledgeBaseResponse])
def list_knowledge_bases(agent_id: int, db: Session = Depends(get_db)):
    """List knowledge bases for an agent"""
    kbs = db.query(KnowledgeBase).filter(KnowledgeBase.agent_id == agent_id).all()
    return kbs


@router.post("/{agent_id}/knowledge-bases", response_model=KnowledgeBaseResponse)
def create_knowledge_base(agent_id: int, kb: KnowledgeBaseCreate, db: Session = Depends(get_db)):
    """Create a knowledge base for an agent"""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    kb_data = kb.model_dump()
    kb_data["agent_id"] = agent_id
    db_kb = KnowledgeBase(**kb_data)
    db.add(db_kb)
    db.commit()
    db.refresh(db_kb)
    return db_kb
