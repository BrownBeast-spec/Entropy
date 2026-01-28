# WITS Trade/Market Intelligence Agent

## Overview
The WITS (World Integrated Trade Solution) agent provides comprehensive trade and market intelligence for pharmaceutical products using World Bank trade data.

## Features
- **Trade Barrier Analysis**: Tariff rates and customs duties for pharmaceutical products
- **Market Access Intelligence**: Import/export values and trade flows
- **Country-Specific Data**: Trade data for specific countries or global markets
- **HS Code Mapping**: Automatic mapping of drug names to Harmonized System codes
- **Market Insights**: Automated analysis of trade barriers and market opportunities

## Query Detection
The agent activates for queries containing:
- Trade keywords: `trade`, `market`, `export`, `import`, `tariff`, `duty`
- Market keywords: `market access`, `pricing`, `competition`, `supply chain`
- Geographic keywords: Country names (USA, China, India, etc.)
- Drug names: Automatically detected pharmaceutical products

## Example Queries
```
"aspirin trade barriers in USA and China"
"ibuprofen market access in European markets"
"antibiotics export from India"
"vaccine global trade statistics"
"insulin pricing and tariffs worldwide"
```

## Data Sources
- **WITS World Bank API**: Official trade and tariff data
- **Harmonized System (HS) Codes**: International product classification
- **Country Code Mappings**: ISO country codes for trade reporting

## Output Structure
```json
{
  "query": "aspirin trade in USA",
  "searchType": "trade_market_data",
  "hsCode": "300490",
  "countriesAnalyzed": ["usa"],
  "totalResults": 1,
  "results": [{
    "country": "USA",
    "hsCode": "300490",
    "tariffData": {...},
    "tradeData": {...},
    "summary": {
      "tariffRate": "5.2%",
      "importValue": "$1,250,000",
      "marketInsights": [...]
    }
  }],
  "timestamp": "2024-01-01T00:00:00.000Z",
  "dataSource": "WITS World Bank"
}
```

## Integration
The WITS agent is fully integrated into the LangGraph.js multi-agent workflow and runs in parallel with other specialized agents (Perplexity, DrugBank, PubChem, openFDA) for comprehensive drug research reports.