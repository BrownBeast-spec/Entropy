# DrugBank Integration for Entropy Research Platform

This integration adds comprehensive drug information search capabilities to your agentic AI research workflow using the DrugBank XML database.

## Features

- ✅ **Automatic drug detection**: Queries are automatically analyzed to detect drug-related content
- ✅ **Multi-strategy search**: Search by drug name, indication, mechanism of action, target, or category
- ✅ **Rich drug data**: Access to 15+ drug properties including mechanism, targets, interactions, pharmacokinetics
- ✅ **High-quality results**: DrugBank results are prioritized with authority score of 0.93
- ✅ **Seamless integration**: DrugBank results automatically merge with web search results
- ✅ **Full-text search**: Fast SQLite FTS5 search across drug names, descriptions, indications, mechanisms

## Architecture

```
┌─────────────────────┐
│ full_database.xml   │
│ (DrugBank XML)      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ drugbank-parser.js  │ ──► Extracts structured drug data
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  drugbank.db        │ ──► SQLite database with FTS5 indexes
│  (SQLite)           │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ drugbank-search.js  │ ──► Search functions (name, indication, mechanism, target)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   server.js         │ ──► Integrated into /api/search endpoint
│  (Express API)      │
└─────────────────────┘
```

## Database Schema

### Main Tables
- **drugs**: Core drug information (name, description, indication, mechanism, pharmacology)
- **targets**: Protein/gene targets with actions and polypeptide data
- **interactions**: Drug-drug and drug-food interactions
- **categories**: Therapeutic categories (e.g., "Analgesics", "Antibiotics")
- **synonyms**: Alternative drug names and brand names
- **pathways**: Metabolic and signaling pathways
- **patents**: Patent information with expiration dates
- **external_identifiers**: Links to PubChem, ChEMBL, KEGG, etc.

### Full-Text Search Tables
- **drugs_fts**: FTS5 index on drug names, descriptions, indications, mechanisms
- **targets_fts**: FTS5 index on target names and organisms

## Setup Instructions

### 1. Place DrugBank XML File

Download the DrugBank XML file and place it in the backend directory:

```bash
cd /home/beast/Documents/Hackathons/Entropy/backend
# Place full_database.xml here
```

### 2. Initialize Database

Run the initialization script to parse XML and populate database:

```bash
node init-drugbank.js
```

This will:
- Parse the DrugBank XML file
- Create SQLite database with optimized indexes
- Insert all drug data with related information
- Run test searches to verify functionality

**Note**: The initialization may take 5-15 minutes depending on file size.

To force re-initialization:
```bash
node init-drugbank.js --force
```

### 3. Start Server

The DrugBank integration is automatically enabled when you start the server:

```bash
npm start
```

## Usage

### Automatic Detection

The system automatically detects drug-related queries using keywords like:
- Drug names (aspirin, metformin, etc.)
- Drug categories (antibiotic, analgesic, etc.)
- Clinical terms (indication, mechanism, target, inhibitor, etc.)
- Disease names (diabetes, hypertension, cancer, etc.)
- Drug-related concepts (repurposing, interaction, adverse, etc.)

### Query Examples

**Example 1: Drug name search**
```
Query: "What is aspirin used for?"
→ Searches DrugBank for aspirin
→ Returns: Indication, mechanism, targets, interactions
```

**Example 2: Indication search**
```
Query: "Drugs for treating diabetes"
→ Searches by indication
→ Returns: All drugs indicated for diabetes
```

**Example 3: Mechanism search**
```
Query: "ACE inhibitors for hypertension"
→ Searches by mechanism of action
→ Returns: Drugs that inhibit ACE
```

**Example 4: Target search**
```
Query: "Drugs targeting EGFR"
→ Searches by protein target
→ Returns: Drugs that target EGFR protein
```

## API Response Format

DrugBank results are merged into the standard search results:

```json
{
  "results": [
    [
      {
        "title": "Aspirin (DrugBank)",
        "url": "https://go.drugbank.com/drugs/DB00945",
        "snippet": "Indicated for use in reducing fever, pain...",
        "source": "DrugBank",
        "drugbank_data": {
          "drugbank_id": "DB00945",
          "mechanism": "Aspirin inhibits COX-1 and COX-2...",
          "targets": 3,
          "interactions": 156,
          "groups": ["approved"],
          "search_type": "drug_name"
        },
        "relevanceScore": 0.93
      }
    ]
  ]
}
```

## Search Functions

### Direct API Usage (Advanced)

```javascript
const DrugBankSearch = require('./drugbank-search');
const search = new DrugBankSearch();

// Search by drug name
const drugs = await search.searchDrugsByName('aspirin', 10);

// Search by indication
const results = await search.searchByIndication('diabetes', 20);

// Search by mechanism
const mechanisms = await search.searchByMechanism('inhibitor', 20);

// Search by target
const targets = await search.searchByTarget('EGFR', 20);

// Get drug interactions
const drug = await search.getDrugInteractions('aspirin');

// Get complete drug details
const details = await search.getDrugDetails('DB00945');

// Smart search (tries multiple strategies)
const smartResults = await search.smartSearch('cancer treatment', 10);

// Check if query is drug-related
const isDrug = search.isDrugRelatedQuery('What is metformin?');
```

## Performance Optimizations

- **Batched parsing**: Processes 50 drugs at a time
- **FTS5 indexes**: Full-text search with rank-based sorting
- **SQLite indexes**: Optimized indexes on all foreign keys and search fields
- **Parallel searches**: DrugBank and web searches execute in parallel
- **Smart deduplication**: Prevents duplicate results across sources

## Logging

The integration provides detailed logging:

```
[DRUGBANK] Drug-related query detected, searching DrugBank...
[DRUGBANK] Adding 5 DrugBank results for query 1 (indication)
[OK] Search completed: 28 total results (5 from DrugBank)
```

## Troubleshooting

### Database not initialized
**Error**: `Error searching drugs by name: no such table: drugs`

**Solution**: Run `node init-drugbank.js` to initialize database

### XML file not found
**Error**: `ERROR: DrugBank XML file not found`

**Solution**: Place `full_database.xml` in the backend directory

### FTS5 not supported
**Error**: `no such module: fts5`

**Solution**: Upgrade SQLite to version 3.9.0 or higher

### Slow searches
**Solution**: Ensure indexes are created and database is properly initialized

## Data Sources

- DrugBank: https://go.drugbank.com/
- Full database XML available with academic license
- Contains 15,000+ approved, investigational, and experimental drugs

## License

DrugBank data is subject to DrugBank's license terms. Ensure you have appropriate access rights before using the database.

## Future Enhancements

- [ ] Vector embeddings for semantic drug search
- [ ] REST API endpoint for direct DrugBank queries
- [ ] Drug similarity scoring
- [ ] Clinical trial data integration
- [ ] Real-time updates from DrugBank API
- [ ] Drug repurposing recommendations
- [ ] Adverse event correlation analysis

## Support

For issues or questions about the DrugBank integration, check:
- `init-drugbank.js` test output for verification
- Server logs for DrugBank search activity
- SQLite database stats using `sqlite3 drugbank.db ".schema"`
