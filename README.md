# AI Agent Platform

A proof-of-concept application for creating, managing, and deploying AI agents with visual flow building capabilities.

## Features

- **Agent Management**: Create, read, update, delete agents with full CRUD operations
- **Visual Flow Builder**: Drag-and-drop interface using React Flow to design agent workflows
- **Multiple LLM Providers**: Support for OpenAI, Google Gemini, Anthropic, and local models (Ollama)
- **Prompt Management**: Create and manage system prompts with placeholder support
- **RAG Support**: Vector database integration using ChromaDB for knowledge bases
- **API Connections**: Connect agents to external APIs for enhanced capabilities
- **Intent Routing**: Analyze user intent and route to appropriate agents
- **Security**: Block malicious or sensitive content with pattern matching
- **Chat History**: Persistent conversation history with session management

## Architecture

```
ai-agent-platform/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/            # API routes
│   │   ├── core/           # Config, database
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic
│   │       ├── llm/        # LLM provider abstraction
│   │       ├── routing/    # Intent routing
│   │       └── rag/        # RAG pipeline
│   └── requirements.txt
├── frontend/               # React + TypeScript frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Page components
│   │   ├── stores/         # Zustand state management
│   │   └── services/       # API services
│   └── package.json
└── docker-compose.yml
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file and configure
cp .env.example .env
# Edit .env with your API keys

# Run the server
uvicorn app.main:app --reload
```

The API will be available at http://localhost:8000

API Documentation: http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will be available at http://localhost:3000

### Docker Setup

```bash
# Build and run all services
docker-compose up --build
```

## Usage

### 1. Create an Agent

1. Go to the Agents page
2. Click "Create Agent"
3. Enter name and description
4. Configure LLM provider and model in settings

### 2. Build Agent Flow

1. Open the Agent Builder
2. Use the node panel to add components:
   - **Start**: Entry point
   - **Prompt**: Add system/user prompts
   - **LLM**: Process with language model
   - **Condition**: Add branching logic
   - **API**: Call external APIs
   - **Output**: Final response

3. Connect nodes by dragging from handles
4. Save the flow

### 3. Configure Prompts

1. Click "Prompts" in the builder
2. Create system prompts with placeholders: `{{variable_name}}`
3. Placeholders are replaced with context values during chat

### 4. Test the Agent

1. Click "Test" or go to chat page
2. Send messages to interact with your agent
3. View chat history

### 5. Deploy

Click the deploy button to mark the agent as production-ready.

## API Endpoints

### Agents
- `GET /api/v1/agents` - List all agents
- `POST /api/v1/agents` - Create agent
- `GET /api/v1/agents/{id}` - Get agent
- `PUT /api/v1/agents/{id}` - Update agent
- `DELETE /api/v1/agents/{id}` - Delete agent
- `POST /api/v1/agents/{id}/deploy` - Deploy agent

### Chat
- `POST /api/v1/agents/{id}/chat` - Send message
- `GET /api/v1/agents/{id}/chat/{session_id}/history` - Get history

### Prompts
- `GET /api/v1/agents/{id}/prompts` - List prompts
- `POST /api/v1/agents/{id}/prompts` - Create prompt
- `PUT /api/v1/agents/{id}/prompts/{prompt_id}` - Update prompt

### Router
- `POST /api/v1/router` - Create router config
- `POST /api/v1/router/{id}/route` - Route message

### Providers
- `GET /api/v1/providers` - List LLM providers

## LLM Providers

### OpenAI
Set `OPENAI_API_KEY` in your environment.

### Google Gemini
Set `GOOGLE_API_KEY` in your environment.

### Anthropic
Set `ANTHROPIC_API_KEY` in your environment.

### Local (Ollama)
1. Install Ollama: https://ollama.ai
2. Pull a model: `ollama pull llama2`
3. Set `LOCAL_LLM_URL` (default: http://localhost:11434)

## Tech Stack

### Backend
- FastAPI - Web framework
- SQLAlchemy - ORM
- Pydantic - Data validation
- ChromaDB - Vector database
- httpx - Async HTTP client

### Frontend
- React 18
- TypeScript
- React Flow - Flow builder
- Zustand - State management
- Tailwind CSS - Styling
- Vite - Build tool

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License
