# Multi-Query Search System Documentation

## Overview

This application implements a sophisticated multi-query search system that decomposes complex queries, searches the web, and synthesizes comprehensive answers with automated summarization.

## Architecture

The system follows a **four-stage pipeline**:

### Stage 1: Query Decomposition
- Complex queries are broken down into 5 or fewer sub-questions
- Uses OpenAI GPT-4o-mini for intelligent decomposition
- Each sub-question is independently searchable

### Stage 2: Multi-Query Search Execution
- Executes all sub-queries in parallel using Perplexity Search API
- Retrieves up to 5 results per sub-query
- Maximum of 25 total results (5 sub-queries × 5 results)

### Stage 3: Data Accumulation
- Results are accumulated in memory during processing
- Structured storage with metadata tracking
- Efficient in-memory processing for up to 10MB of data

### Stage 4: Summary Generation
- Synthesizes information from all search results
- Uses OpenAI GPT-4o for high-quality summarization
- Generates markdown-formatted responses with tables and structured data

## Setup Instructions

### 1. Install Dependencies
Already installed:
```bash
npm install @perplexity-ai/perplexity_ai
```

### 2. Configure API Keys
Edit `.env` file and add your API keys:
```env
REACT_APP_PERPLEXITY_API_KEY=your_perplexity_api_key_here
REACT_APP_OPENAI_API_KEY=your_openai_api_key_here
```

**Get API Keys:**
- Perplexity API: https://www.perplexity.ai/settings/api
- OpenAI API: https://platform.openai.com/api-keys

### 3. Start the Application
```bash
npm start
```

## Usage

1. **Enter a query** in the search input at the bottom of the dashboard
2. **Click Send** or press Enter
3. **Wait for processing** - you'll see a loading indicator showing:
   - Query decomposition
   - Web search execution
   - Summary synthesis
4. **View results** in three tabs:
   - **Summary**: Comprehensive synthesized answer with markdown formatting
   - **Sources**: All referenced sources with links
   - **Details**: Query breakdown showing sub-queries and individual results

## Features

### Smart Query Decomposition
- Automatically identifies complex queries
- Breaks them into focused sub-questions
- Maintains semantic meaning

### Parallel Search
- Executes multiple searches simultaneously
- Efficient data retrieval
- Comprehensive coverage

### Rich Result Display
- **Markdown rendering**: Headers, lists, bold/italic text
- **Table support**: Automatically formats comparison tables
- **Source attribution**: Links to all referenced sources
- **Query breakdown**: View how your query was decomposed

### UI Components
- Loading states with progress indicators
- Tabbed interface for organized results
- Expandable source lists
- Accordion for detailed query breakdown

## File Structure

```
src/
├── services/
│   └── MultiQuerySearchService.js    # Main search orchestration
├── components/
│   ├── Dashboard.jsx                  # Main UI with search integration
│   └── SearchResults.jsx              # Results display component
```

## API Usage Limits

### Perplexity Search API
- Maximum 5 sub-queries per request
- Maximum 5 results per sub-query
- Default 1024 tokens per page

### OpenAI API
- Query decomposition: GPT-4o-mini (~500 tokens)
- Summary generation: GPT-4o (~2000 tokens)

## Example Queries

### Simple Query
```
What is quantum computing?
```
- Treated as single query
- Direct search and summary

### Complex Query
```
Compare the performance, pricing, and features of AWS, Azure, and Google Cloud
```
- Decomposed into:
  1. AWS performance metrics and features
  2. Azure performance metrics and features
  3. Google Cloud performance metrics and features
  4. Cloud provider pricing comparison
  5. Feature comparison between major cloud providers

### Research Query
```
Did Microsoft or Google make more money last year?
```
- Decomposed into:
  1. Microsoft revenue last year
  2. Google revenue last year
- Results synthesized with comparison table

## Error Handling

The system includes fallback mechanisms:
- If decomposition fails, uses original query
- Network errors are caught and logged
- User-friendly error messages in UI

## Performance

- **Memory**: ~5-10MB for typical query results
- **Processing time**: 10-20 seconds for complex queries
- **Parallel execution**: All searches run simultaneously

## Troubleshooting

### "API key not found" error
- Ensure `.env` file contains valid API keys
- Restart the development server after adding keys

### No results displayed
- Check browser console for errors
- Verify API keys are correct
- Check network connection

### Slow response
- Complex queries take longer (15-20 seconds)
- Check API rate limits
- Consider using simpler queries

## Future Enhancements

Potential improvements:
- Streaming results as they arrive
- Caching frequent queries
- Chart generation from data
- Export results to PDF/Word
- Custom search domains
- Regional search filters

## Technical Details

### Query Decomposition Algorithm
Uses GPT-4o-mini with structured prompts to ensure:
- Independent sub-questions
- Maximum 5 queries
- JSON array output format

### Data Accumulation
In-memory JavaScript objects with structure:
```javascript
{
  originalQuery: string,
  timestamp: string,
  subQueries: [{
    query: string,
    results: [],
    resultCount: number
  }],
  totalResults: number
}
```

### Summary Synthesis
Hybrid extractive-abstractive approach:
1. Extract key points from each result
2. Identify patterns and agreements
3. Generate coherent narrative
4. Format with markdown

## Credits

Built using:
- Perplexity Search API for web search
- OpenAI GPT-4o for summarization
- React + TailwindCSS for UI
- Radix UI components

---

For questions or issues, check the browser console for detailed logs.
