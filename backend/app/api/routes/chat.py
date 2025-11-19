from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
from typing import List
from app.core.database import get_db
from app.models.agent import Agent, Prompt, ChatSession, ChatMessage, KnowledgeBase
from app.schemas.agent import ChatRequest, ChatResponse, ChatMessageResponse
from app.services.llm.providers import get_llm_provider
from app.services.rag.knowledge_service import RAGPipeline, KnowledgeService

router = APIRouter()


@router.post("/{agent_id}/chat", response_model=ChatResponse)
async def chat_with_agent(agent_id: int, chat_request: ChatRequest, db: Session = Depends(get_db)):
    """Chat with an agent"""
    # Get agent
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    # Get or create session
    session_id = chat_request.session_id or str(uuid.uuid4())
    session = db.query(ChatSession).filter(
        ChatSession.session_id == session_id,
        ChatSession.agent_id == agent_id
    ).first()

    if not session:
        session = ChatSession(agent_id=agent_id, session_id=session_id)
        db.add(session)
        db.commit()
        db.refresh(session)

    # Get prompts for the agent
    prompts = db.query(Prompt).filter(
        Prompt.agent_id == agent_id,
        Prompt.is_active == True
    ).order_by(Prompt.order).all()

    # Build messages from history
    messages = []

    # Add system prompts
    for prompt in prompts:
        if prompt.prompt_type == "system":
            # Replace placeholders if context is provided
            content = prompt.content
            if chat_request.context:
                for key, value in chat_request.context.items():
                    content = content.replace(f"{{{{{key}}}}}", str(value))
            messages.append({"role": "system", "content": content})

    # Check if RAG is enabled
    knowledge_bases = db.query(KnowledgeBase).filter(
        KnowledgeBase.agent_id == agent_id,
        KnowledgeBase.is_active == True
    ).all()

    # Apply RAG if knowledge bases exist
    if knowledge_bases:
        knowledge_service = KnowledgeService()
        rag_pipeline = RAGPipeline(knowledge_service)

        for kb in knowledge_bases:
            if kb.collection_name:
                context = rag_pipeline.build_context(
                    chat_request.message,
                    kb.collection_name,
                    n_results=3
                )
                if context:
                    messages.append({
                        "role": "system",
                        "content": f"Relevant context from {kb.name}:\n{context}"
                    })

    # Add chat history
    history = db.query(ChatMessage).filter(
        ChatMessage.session_id == session.id
    ).order_by(ChatMessage.created_at).all()

    for msg in history[-10:]:  # Last 10 messages for context
        messages.append({"role": msg.role, "content": msg.content})

    # Add current message
    messages.append({"role": "user", "content": chat_request.message})

    # Save user message
    user_message = ChatMessage(
        session_id=session.id,
        role="user",
        content=chat_request.message
    )
    db.add(user_message)

    # Get LLM response
    try:
        llm = get_llm_provider(
            provider=agent.llm_provider,
            model=agent.llm_model
        )

        response_text = await llm.generate(
            messages=messages,
            temperature=float(agent.temperature),
            max_tokens=agent.max_tokens
        )

        # Save assistant message
        assistant_message = ChatMessage(
            session_id=session.id,
            role="assistant",
            content=response_text
        )
        db.add(assistant_message)
        db.commit()

        return ChatResponse(
            response=response_text,
            session_id=session_id,
            metadata={"model": agent.llm_model, "provider": agent.llm_provider}
        )

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error generating response: {str(e)}")


@router.get("/{agent_id}/chat/{session_id}/history", response_model=List[ChatMessageResponse])
def get_chat_history(agent_id: int, session_id: str, db: Session = Depends(get_db)):
    """Get chat history for a session"""
    session = db.query(ChatSession).filter(
        ChatSession.session_id == session_id,
        ChatSession.agent_id == agent_id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session.id
    ).order_by(ChatMessage.created_at).all()

    return messages


@router.delete("/{agent_id}/chat/{session_id}")
def delete_chat_session(agent_id: int, session_id: str, db: Session = Depends(get_db)):
    """Delete a chat session"""
    session = db.query(ChatSession).filter(
        ChatSession.session_id == session_id,
        ChatSession.agent_id == agent_id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    db.delete(session)
    db.commit()
    return {"message": "Session deleted successfully"}
