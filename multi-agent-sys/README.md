# Clinical Trials Intelligence Multi-Agent System

A sophisticated multi-agent system that combines ClinicalTrials.gov API data with AI-powered research to provide comprehensive clinical trials intelligence.

## System Architecture

The system uses a **Master-Worker** architecture with three core agents:

### 1. Master Agent
- Orchestrates the entire workflow
- Analyzes user queries and extracts intent
- Coordinates worker agents in parallel
- Synthesizes results from both workers
- Generates visualizations and reports

### 2. ClinicalTrials API Worker
- Fetches data from ClinicalTrials.gov API
- Analyzes trial phases, sponsors, and status
- Computes enrollment statistics
- Processes raw trial data into structured insights

### 3. Perplexity Research Worker
- Performs AI-powered web research
- Analyzes treatment landscapes and emerging therapies
- Finds comparable clinical trials
- Evaluates trial outcomes and failure patterns
- Provides citations from medical sources

## Workflow

```
1. User Query Input
   ↓
2. Master Agent Analyzes Query
   ↓
3. Parallel Execution:
   ├─→ ClinicalTrials API Worker (fetches trial data)
   └─→ Perplexity Research Worker (performs AI research)
   ↓
4. Master Agent Synthesizes Results
   ↓
5. Generate Visualizations (charts & graphs)
   ↓
6. Display Comprehensive Report
```

## Output

The system generates:
- **Executive Summary**: High-level insights
- **Clinical Trials Analysis**: Phase distribution, sponsors, enrollment stats
- **Research Insights**: Treatment landscape, outcomes analysis
- **Recommendations**: Actionable intelligence
- **Visualizations**: Phase distribution, status distribution, top sponsors charts
- **JSON Report**: Complete data export

## Usage

```bash
python multi-agent.py
```

Enter your query when prompted, for example:
- "Analyze clinical trials for alzheimer"
- "Show me cancer immunotherapy trials"
- "What are the phase 3 trials for diabetes"

## Configuration

Set your Perplexity API key:
```bash
export PERPLEXITY_API_KEY="your-api-key"
```

Or the system will use the fallback key in the code.

## Dependencies

- `perplexityai` - Perplexity AI API client
- `langgraph` - Agent workflow orchestration
- `requests` - HTTP API calls
- `matplotlib` & `seaborn` - Visualizations
- `pandas` - Data processing

## Global Memory System

All agents share a `GlobalMemory` object that tracks:
- User queries and intent
- Clinical trials data
- Research insights
- Execution logs
- Errors and timestamps

This enables seamless data sharing and comprehensive audit trails.
