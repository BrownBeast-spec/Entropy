# System Architecture Diagram

## Component Hierarchy

```
Dashboard.jsx
    │
    ├─── SearchResults.jsx (conditionally rendered)
    │       │
    │       ├─── Tabs Component
    │       │       ├─── Summary Tab (markdown rendered)
    │       │       ├─── Sources Tab (clickable links)
    │       │       └─── Details Tab (accordion)
    │       │
    │       └─── UI Components
    │               ├─── Card
    │               ├─── Badge
    │               ├─── Button
    │               ├─── Accordion
    │               └─── Tabs
    │
    └─── MultiQuerySearchService
            │
            ├─── decompose() → OpenAI GPT-4o-mini
            ├─── executeMultiSearch() → Perplexity API
            ├─── accumulateData() → In-Memory Storage
            └─── synthesize() → OpenAI GPT-4o
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER INPUT                            │
│                   "Complex Query Text"                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  STAGE 1: DECOMPOSITION                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  MultiQuerySearchService.decompose()                 │   │
│  │  • Sends query to OpenAI GPT-4o-mini                │   │
│  │  • Returns array of sub-queries (max 5)            │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
         ┌───────────────────────────────────┐
         │   Sub-Query Array (1-5 queries)   │
         └───────────────┬───────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              STAGE 2: PARALLEL SEARCH                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  MultiQuerySearchService.executeMultiSearch()        │   │
│  │                                                       │   │
│  │  Query 1 ──┐                                        │   │
│  │  Query 2 ──┤                                        │   │
│  │  Query 3 ──┼─→ Perplexity API (5 results each)    │   │
│  │  Query 4 ──┤                                        │   │
│  │  Query 5 ──┘                                        │   │
│  │                                                       │   │
│  │  Returns: Array of result arrays                    │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│          STAGE 3: DATA ACCUMULATION (IN-MEMORY)             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  MultiQuerySearchService.accumulateData()            │   │
│  │                                                       │   │
│  │  JavaScript Heap Memory                             │   │
│  │  ┌─────────────────────────────────────────┐       │   │
│  │  │ {                                         │       │   │
│  │  │   originalQuery: string,                 │       │   │
│  │  │   timestamp: string,                     │       │   │
│  │  │   subQueries: [                          │       │   │
│  │  │     {                                     │       │   │
│  │  │       query: string,                     │       │   │
│  │  │       results: [{                        │       │   │
│  │  │         title: string,                   │       │   │
│  │  │         url: string,                     │       │   │
│  │  │         snippet: string,                 │       │   │
│  │  │         date: string                     │       │   │
│  │  │       }],                                 │       │   │
│  │  │       resultCount: number                │       │   │
│  │  │     }                                     │       │   │
│  │  │   ],                                      │       │   │
│  │  │   totalResults: number                   │       │   │
│  │  │ }                                         │       │   │
│  │  └─────────────────────────────────────────┘       │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│            STAGE 4: SYNTHESIS & SUMMARIZATION                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  MultiQuerySearchService.synthesize()                │   │
│  │                                                       │   │
│  │  1. Extract key information from results            │   │
│  │  2. Build synthesis prompt                          │   │
│  │  3. Send to OpenAI GPT-4o                          │   │
│  │  4. Receive formatted summary                       │   │
│  │     • Markdown formatted                            │   │
│  │     • Tables where applicable                       │   │
│  │     • Headers and lists                             │   │
│  │     • Source attribution                            │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                     FINAL RESULT OBJECT                      │
│  {                                                           │
│    summary: string (markdown),                              │
│    sources: [{                                              │
│      query: string,                                         │
│      keyPoints: string,                                     │
│      sources: [{ title, url, date }]                       │
│    }],                                                       │
│    metadata: {                                              │
│      queriesExecuted: number,                              │
│      resultsRetrieved: number,                             │
│      timestamp: string                                      │
│    },                                                        │
│    accumulatedData: { ... }                                │
│  }                                                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    UI RENDERING                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  SearchResults.jsx                                   │   │
│  │                                                       │   │
│  │  • Metadata Card (queries, results, timestamp)      │   │
│  │  • Tabs Interface                                    │   │
│  │    ├─ Summary: Rendered markdown with tables        │   │
│  │    ├─ Sources: Clickable links (expandable)         │   │
│  │    └─ Details: Accordion of sub-queries             │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## API Interactions

```
┌──────────────┐
│   Frontend   │
│  (React App) │
└──────┬───────┘
       │
       │ 1. User submits query
       │
       ▼
┌──────────────────────┐
│ MultiQuerySearch     │
│ Service              │
└──┬─────────┬─────┬───┘
   │         │     │
   │ 2a      │ 2b  │ 2c
   │         │     │
   ▼         ▼     ▼
┌─────┐  ┌────────┐  ┌─────┐
│     │  │        │  │     │
│ GPT │  │Perplx  │  │ GPT │
│ 4o  │  │Search  │  │ 4o  │
│mini │  │  API   │  │     │
│     │  │        │  │     │
└─────┘  └────────┘  └─────┘
Decomp.   Multi-     Synth.
         Search

3. Returns formatted result to UI
```

## Memory Management

```
Request Lifecycle:
─────────────────

1. User submits query → React state update
2. Service processes → ~5-10MB heap allocation
3. Results displayed → State holds final object
4. User navigates away → Garbage collection
5. Memory freed

Memory Footprint per Query:
───────────────────────────

• Sub-queries array: ~500 bytes
• Search results (25 items): ~5-8 MB
• Accumulated data: ~1-2 MB
• Final summary: ~50-100 KB
───────────────────────────
Total: ~7-11 MB (typical)
```

## Error Handling Flow

```
┌────────────────┐
│  User Query    │
└───────┬────────┘
        │
        ▼
   ┌─────────┐
   │ Try     │
   │ Process │
   └────┬────┘
        │
        ├─── Success ──→ Display Results
        │
        └─── Error ───→ Catch Block
                         │
                         ├─→ Log to console
                         ├─→ Show error state (optional)
                         └─→ Fallback behavior
                              │
                              ├─ Decompose fails → Use original query
                              └─ Search fails → Show error message
```

## File Dependencies

```
Dashboard.jsx
    ├── imports SearchResults.jsx
    ├── imports MultiQuerySearchService
    └── imports UI components
         ├── Card
         ├── Badge
         └── others...

SearchResults.jsx
    ├── imports UI components
    │    ├── Card
    │    ├── Badge
    │    ├── Button
    │    ├── Tabs
    │    └── Accordion
    └── imports Lucide icons

MultiQuerySearchService.js
    ├── imports Perplexity SDK
    └── imports axios (for OpenAI)
```

## Environment Configuration

```
.env File
─────────
REACT_APP_PERPLEXITY_API_KEY  ──→  Used by Perplexity client
REACT_APP_OPENAI_API_KEY      ──→  Used by axios for OpenAI

↓ Loaded at runtime

process.env.REACT_APP_*
```

## Performance Characteristics

```
┌─────────────────────┬──────────────┬──────────────┐
│ Operation           │ Time         │ Memory       │
├─────────────────────┼──────────────┼──────────────┤
│ Query Decomposition │ 1-2 seconds  │ ~500 bytes   │
│ Multi-Search        │ 3-8 seconds  │ ~5-8 MB      │
│ Data Accumulation   │ <100ms       │ ~1-2 MB      │
│ Summary Generation  │ 5-10 seconds │ ~100 KB      │
├─────────────────────┼──────────────┼──────────────┤
│ TOTAL (typical)     │ 10-20 sec    │ ~7-11 MB     │
└─────────────────────┴──────────────┴──────────────┘
```

## Scalability Considerations

```
Current Limits:
───────────────
• Max sub-queries: 5
• Results per query: 5
• Total results: 25
• Tokens per page: 1024
• Summary tokens: 2000

Future Scaling Options:
───────────────────────
• Stream results as they arrive
• Use Redis for caching
• Implement result pagination
• Add query result caching
• Background processing for large queries
```

---

This architecture provides a robust, scalable foundation for intelligent web search with automated summarization.
