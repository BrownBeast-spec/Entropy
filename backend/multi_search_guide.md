# DrugBank Multi-Drug Search Integration Guide

## Overview

The system now has **enhanced DrugBank integration** that extracts multiple drug names from queries and retrieves comprehensive information from the local SQLite database.

## Current Implementation

### ✅ What's Working

**1. SQLite Database Access**
- Database: `/backend/drugbank.db` (61MB)
- Direct SQL queries to retrieve drug information
- Full-text search capabilities
- ~13,000+ drugs with complete metadata

**2. Multi-Drug Extraction (NEW)**
- Automatically extracts multiple drug names from a single query
- Uses pattern matching for common drug naming conventions:
  - Monoclonal antibodies: `-mab`, `-umab`
  - Kinase inhibitors: `-nib`, `-tinib`
  - Common suffixes: `-pril`, `-sartan`, `-olol`, `-statin`, etc.
  - Comparison detection: "Compare Aspirin and Ibuprofen"
- Filters out common English words to reduce false positives

**3. Smart Search Strategies**
The system tries multiple search approaches in sequence:
1. **Drug name search** - Exact and fuzzy matching
2. **Indication search** - By disease/condition
3. **Mechanism search** - By mechanism of action
4. **Target search** - By protein/gene targets
5. **Category search** - By drug classification

**4. Data Retrieved Per Drug**
- Basic info: name, DrugBank ID, description, indication
- Mechanism of action
- Pharmacodynamics & pharmacokinetics
- Target proteins (with counts)
- Drug-drug interactions (with counts)
- Food interactions
- Categories and groups
- Patents
- External identifiers (PubChem, ChEMBL, etc.)

## How It Works (Flow Diagram)

```
User Query: "Compare Aspirin and Ibuprofen for pain relief"
    |
    v
[Query Detection]
    ├─> isDrugRelatedQuery() → TRUE (contains "pain")
    |
    v
[Multi-Drug Extraction] (NEW)
    ├─> extractDrugNames()
    ├─> Finds: ["Aspirin", "Ibuprofen"]
    ├─> Pattern: comparison + drug names
    |
    v
[Parallel Search Execution]
    ├─> General smartSearch("Compare Aspirin...", 10)
    │   └─> Returns: drugs related to pain, inflammation
    |
    ├─> Specific search: searchDrugsByName("Aspirin", 3)
    │   └─> SQLite: SELECT * FROM drugs WHERE name LIKE '%Aspirin%'
    │   └─> Returns: Aspirin + synonyms (Acetylsalicylic acid, etc.)
    |
    └─> Specific search: searchDrugsByName("Ibuprofen", 3)
        └─> SQLite: SELECT * FROM drugs WHERE name LIKE '%Ibuprofen%'
        └─> Returns: Ibuprofen + related drugs
    |
    v
[Results Deduplication]
    ├─> Combines all results
    ├─> Removes duplicates by drugbank_id
    ├─> Total: ~10-20 unique drugs
    |
    v
[Result Enrichment]
    ├─> For each drug:
    │   ├─> Count targets: SELECT COUNT(*) FROM targets WHERE drugbank_id = ?
    │   └─> Count interactions: SELECT COUNT(*) FROM interactions WHERE drugbank_id = ?
    |
    v
[Format & Merge with Web Results]
    ├─> Convert to standard format
    ├─> Assign high relevance score (0.93)
    ├─> Merge with Perplexity web results
    └─> Return top 25 per query
```

## API Examples

### Example 1: Single Drug Query
```javascript
// Query: "Metformin mechanism of action"
// 
// DrugBank Processing:
// 1. Extracts: ["Metformin"]
// 2. Searches DB: smartSearch() + searchDrugsByName("Metformin")
// 3. Returns: Metformin details with full mechanism data
```

### Example 2: Drug Comparison
```javascript
// Query: "Compare Aspirin and Ibuprofen"
//
// DrugBank Processing:
// 1. Extracts: ["Aspirin", "Ibuprofen"]
// 2. Searches DB for both drugs
// 3. Returns: Both drugs + comparison-relevant drugs
// 4. Can call compareDrugs() for detailed side-by-side
```

### Example 3: Indication-Based Query
```javascript
// Query: "Drugs for diabetes treatment"
//
// DrugBank Processing:
// 1. Extracts: [] (no specific drug names)
// 2. Searches DB: searchByIndication("diabetes", 10)
// 3. Returns: Metformin, Insulin, Glipizide, etc.
```

## New Features

### 1. `multiDrugSearch(query, limit)`
Enhanced search that extracts and searches for multiple drugs:
```javascript
const result = await drugBankSearch.multiDrugSearch("Compare Aspirin and Ibuprofen", 10);

// Returns:
{
  query: "Compare Aspirin and Ibuprofen",
  extractedDrugNames: ["Aspirin", "Ibuprofen"],
  generalSearchType: "indication",
  drugSpecificSearches: [
    { searchTerm: "Aspirin", results: [...], found: true },
    { searchTerm: "Ibuprofen", results: [...], found: true }
  ],
  resultCount: 15,
  results: [...]  // All unique drugs found
}
```

### 2. `batchDrugSearch(drugNames, includeDetails)`
Search for multiple specific drugs:
```javascript
const drugs = await drugBankSearch.batchDrugSearch(
  ["Aspirin", "Ibuprofen", "Naproxen"], 
  true  // include full details
);

// Returns: Array of complete drug objects
```

### 3. `compareDrugs(query)` 
Comprehensive drug comparison:
```javascript
const comparison = await drugBankSearch.compareDrugs("Compare Aspirin and Ibuprofen");

// Returns:
{
  comparisonType: "detailed_comparison",
  drugsCompared: ["Aspirin", "Ibuprofen"],
  comparison: {
    drugs: [
      { name: "Aspirin", mechanism_of_action: "...", targets: 5, ... },
      { name: "Ibuprofen", mechanism_of_action: "...", targets: 3, ... }
    ],
    commonTargets: ["Prostaglandin G/H synthase 1", ...],
    interactionsBetween: [...]  // Drug-drug interactions if any
  }
}
```

## Configuration

### Current Limits (Updated)
- **Perplexity API**: 30 max results per query (up from 15)
- **DrugBank per query**: 10 drugs (up from 5)
- **Results kept per query**: 25 (up from 10)
- **Total sources**: 75-125 for typical 3-5 sub-query search

### File Locations
- Main implementation: `/backend/drugbank-multi-search.js` (NEW)
- Base search: `/backend/drugbank-search.js`
- Database: `/backend/drugbank.db`
- Server integration: `/backend/server.js` (lines 14-23, 618-672)

## Database Schema

The SQLite database includes:

**Tables:**
- `drugs` - Main drug information
- `targets` - Protein/gene targets
- `interactions` - Drug-drug interactions
- `food_interactions` - Food interactions
- `categories` - Drug categories
- `synonyms` - Alternative names
- `pathways` - Biological pathways
- `patents` - Patent information
- `external_identifiers` - Links to other databases
- `drugs_fts` - Full-text search index

## Logging Output

When DrugBank search is triggered, you'll see:
```
[DRUGBANK] Drug-related query detected, searching DrugBank with multi-drug extraction...
[DRUGBANK-MULTI] Processing query: "Compare Aspirin and Ibuprofen"
[DRUGBANK-MULTI] Extracted drug names: Aspirin, Ibuprofen
[DRUGBANK-MULTI] Searching for drug: Aspirin
[DRUGBANK-MULTI] Searching for drug: Ibuprofen
[DRUGBANK-MULTI] Total unique drugs found: 12
[DRUGBANK] Adding 12 DrugBank results for query 1 (search: multi) | Extracted drugs: Aspirin, Ibuprofen
[OK] Search completed: 87 total results (12 from DrugBank)
```

## Testing

To test the multi-drug extraction:

```bash
# Start backend
cd /home/beast/Documents/Hackathons/Entropy/backend
node server.js

# Test queries:
# 1. "Compare Metformin and Insulin for diabetes"
# 2. "Aspirin vs Ibuprofen mechanism of action"
# 3. "Drugs similar to Atorvastatin"
# 4. "Pembrolizumab and Nivolumab comparison"
```

## Future Enhancements

Potential improvements:
1. **NLP-based entity extraction** for better drug name detection
2. **Synonym lookup** before extraction
3. **Disease-to-drug mapping** for indication queries
4. **Cached comparison results** for common drug pairs
5. **Structured output** with comparison tables in synthesis

## Summary

✅ **Database**: Direct SQLite queries working
✅ **Multi-drug extraction**: Automatically finds multiple drugs in queries  
✅ **Comprehensive data**: Full drug information with targets, interactions, etc.
✅ **Smart fallback**: Multiple search strategies if extraction fails
✅ **Integrated**: Seamlessly merged with web search results
✅ **Scalable**: Up to 10 drugs per query, 25 total results per sub-query

The system now intelligently extracts drug names from natural language queries and retrieves comprehensive information from the local DrugBank database!
