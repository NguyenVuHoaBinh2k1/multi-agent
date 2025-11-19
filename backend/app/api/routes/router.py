from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.agent import RouterConfig
from app.schemas.agent import (
    RouterConfigCreate, RouterConfigResponse,
    RouteRequest, RouteResponse
)
from app.services.routing.intent_router import IntentRouter, IntentClassifier

router = APIRouter()


@router.post("/", response_model=RouterConfigResponse)
def create_router_config(config: RouterConfigCreate, db: Session = Depends(get_db)):
    """Create a new router configuration"""
    db_config = RouterConfig(**config.model_dump())
    db.add(db_config)
    db.commit()
    db.refresh(db_config)
    return db_config


@router.get("/", response_model=List[RouterConfigResponse])
def list_router_configs(db: Session = Depends(get_db)):
    """List all router configurations"""
    configs = db.query(RouterConfig).all()
    return configs


@router.get("/{config_id}", response_model=RouterConfigResponse)
def get_router_config(config_id: int, db: Session = Depends(get_db)):
    """Get router configuration by ID"""
    config = db.query(RouterConfig).filter(RouterConfig.id == config_id).first()
    if not config:
        raise HTTPException(status_code=404, detail="Router config not found")
    return config


@router.post("/{config_id}/route", response_model=RouteResponse)
async def route_message(config_id: int, request: RouteRequest, db: Session = Depends(get_db)):
    """Route a message using the specified router configuration"""
    config = db.query(RouterConfig).filter(RouterConfig.id == config_id).first()
    if not config:
        raise HTTPException(status_code=404, detail="Router config not found")

    intent_router = IntentRouter(
        intent_patterns=config.intent_patterns,
        blocked_patterns=config.blocked_patterns,
        agent_mappings=config.agent_mappings,
        default_agent_id=config.default_agent_id
    )

    result = await intent_router.route(
        message=request.message,
        use_llm=True  # Use LLM for better intent detection
    )

    return RouteResponse(**result)


@router.get("/patterns/defaults")
def get_default_patterns():
    """Get default intent patterns for reference"""
    return {
        "intent_patterns": IntentClassifier.get_default_patterns(),
        "blocked_patterns": IntentRouter.DEFAULT_BLOCKED_PATTERNS
    }
