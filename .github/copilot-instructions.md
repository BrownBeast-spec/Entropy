# AI Coding Agent Instructions for Entropy

##Commands 
use Flatpak-Spawn for running commands
## Project Overview
Entropy is an AI-powered drug research platform using a multi-agent architecture. The system orchestrates specialized agents (Perplexity, DrugBank, PubChem, PDF) to gather and synthesize pharmaceutical data from authoritative sources.

## Architecture
- **LangGraph Workflow** (`backend/langgraph-workflow.js`): State-based graph orchestrating agent execution with conditional routing
- **Node Agents**: Converted from classes to LangGraph node functions (Perplexity, DrugBank, PubChem, PDF)
- **State Management**: Shared state object flows through graph nodes with Zod schema validation
- **ACRF Framework** (`backend/acrf/`): Adaptive Contextual Research Framework for query analysis and prompt optimization
- **Backend**: Node.js Express server with SQLite DrugBank cache
- **Frontend**: React with Radix UI components, Three.js for molecular visualizations

## Key Workflows
- **Query Processing**: LangGraph analyzes queries in query-analysis node to determine agent activation
- **Parallel Execution**: Nodes run concurrently via graph edges (Perplexity always, DrugBank/PubChem conditionally)
- **Result Aggregation**: Aggregate node synthesizes data from all sources into structured reports
- **PDF Generation**: PDF node converts final reports to PDF documents

## Development Commands
```bash
# Backend (Node.js)
cd backend && npm start          # Production
cd backend && npm run dev        # Development with nodemon

# Frontend (React)
cd frontend && npm start         # Development server
cd frontend && npm run build     # Production build

# Multi-agent system (Python, separate)
cd multi-agent-sys && python multi-agent.py
```

## Code Patterns
- **Node Functions**: Pure functions taking state and returning updated state
- **Graph Edges**: Define execution flow with conditional routing
- **State Schema**: Zod-validated shared state object
- **Error Handling**: LangGraph built-in retry mechanisms
- **Query Classification**: Use `classifyQuery()` in `langgraph-workflow.js` for adaptive model settings
- **Authority Tiers**: Prioritize sources using predefined weight system in `authorityTiers`
- **Drug Detection**: Use `extractDrugNames()` helper for entity recognition

## Integration Points
- **Perplexity AI**: Web research with model selection (sonar/sonar-pro)
- **DrugBank**: Local SQLite database with XML parsing (`drugbank-*.js`)
- **PubChem**: Chemical structure and property data
- **ClinicalTrials.gov**: Trial data via API
- **PDF Generation**: Puppeteer-based report creation

## Conventions
- **Prompt Engineering**: Use structured templates from `config/researchPrompts.js`
- **Logging**: Consistent `[AGENT]` prefixed console logs
- **API Routes**: `/api/multi-agent-research` for main workflow
- **Environment**: `.env` for API keys (PERPLEXITY_API_KEY, etc.)
- **CORS**: Configured for all origins in development

## File Organization
- `backend/langgraph-workflow.js`: LangGraph state graph and node functions
- `backend/agents/`: Legacy agent classes (kept for reference)
- `backend/acrf/`: Adaptive research framework components
- `backend/config/`: Prompt templates and research configurations
- `frontend/src/`: React components with shadcn/ui patterns
- `multi-agent-sys/`: Python LangGraph implementation (separate system)

## Testing
- Unit tests in `tests/` directory
- API endpoint testing via Postman/Insomnia
- Agent integration testing with mock data

## Deployment
- Backend proxy configured in `frontend/package.json`
- Environment-specific configurations
- Docker support for containerized deployment</content>
<parameter name="filePath">/home/beast/Documents/Hackathons/Entropy/.github/copilot-instructions.md

#Note : Maintain the file structure, if there is something new to be added to this directory dotn create a new file unless needed, follow profeesionalism, no emoji's , no gitter words, no slang words, no unnecessary phrases, keep it precise and to the point.