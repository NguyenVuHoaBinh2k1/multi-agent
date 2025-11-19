from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api.routes import agents, chat, router

# Create database tables
Base.metadata.create_all(bind=engine)

# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    description="AI Agent Platform - Create, manage, and deploy AI agents",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(
    agents.router,
    prefix=f"{settings.API_V1_PREFIX}/agents",
    tags=["Agents"]
)

app.include_router(
    chat.router,
    prefix=f"{settings.API_V1_PREFIX}/agents",
    tags=["Chat"]
)

app.include_router(
    router.router,
    prefix=f"{settings.API_V1_PREFIX}/router",
    tags=["Router"]
)


@app.get("/")
def root():
    """Root endpoint"""
    return {
        "message": "Welcome to AI Agent Platform",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.get(f"{settings.API_V1_PREFIX}/providers")
def list_providers():
    """List available LLM providers and their models"""
    return {
        "providers": [
            {
                "id": "openai",
                "name": "OpenAI",
                "models": ["gpt-4", "gpt-4-turbo", "gpt-3.5-turbo", "gpt-4o", "gpt-4o-mini"]
            },
            {
                "id": "gemini",
                "name": "Google Gemini",
                "models": ["gemini-pro", "gemini-pro-vision", "gemini-1.5-pro", "gemini-1.5-flash"]
            },
            {
                "id": "anthropic",
                "name": "Anthropic",
                "models": ["claude-3-opus-20240229", "claude-3-sonnet-20240229", "claude-3-haiku-20240307", "claude-3-5-sonnet-20241022"]
            },
            {
                "id": "local",
                "name": "Local (Ollama)",
                "models": ["llama2", "llama3", "mistral", "codellama", "phi3"]
            }
        ]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
