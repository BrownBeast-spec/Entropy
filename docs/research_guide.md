# Research Prompt System Guide

## Overview

The Entropy search system includes intelligent prompt templates that automatically structure complex pharmaceutical research queries into comprehensive, multi-stage analyses. This ensures consistent, high-quality research outputs for strategic decision-making.

## Automatic Query Classification

The system automatically detects query types and applies appropriate templates:

### 1. **Drug Repurposing Analysis** (8 stages)
**Triggers:** Keywords like "repurposing", "new indication", "off-label", "value-added generic", "505(b)(2)"

**Example Queries:**
- "How can a pharmaceutical company develop value-added products by repurposing approved molecules?"
- "Analyze opportunities for 505(b)(2) development in rare diseases"
- "Identify generic drugs suitable for new indications with unmet medical needs"

**Analysis Stages:**
1. Market Context
2. Opportunity Mapping
3. Molecule Screening
4. Regulatory Pathways
5. Intellectual Property Strategy
6. Market Potential & Financial Viability
7. Real-World Evidence Strategy
8. Strategic Roadmap & Execution

---

### 2. **Orphan Drug Repurposing** (8 stages, rare disease focus)
**Triggers:** Keywords like "orphan", "rare disease", "ultra-rare", "orphan designation"

**Example Queries:**
- "Opportunities for orphan drug designation in rare metabolic disorders"
- "Repurposing approved drugs for ultra-rare diseases"

**Key Modifications:**
- Emphasizes 7-year orphan exclusivity
- Prioritizes GARD, Orphanet, NORD databases
- Includes pediatric rare disease considerations
- Assesses Fast Track/Breakthrough Therapy eligibility

---

### 3. **Novel Formulation 505(b)(2)** (8 stages, formulation focus)
**Triggers:** Keywords like "formulation", "extended-release", "abuse-deterrent", "dosage form"

**Example Queries:**
- "Develop abuse-deterrent formulation strategy for opioid analgesics"
- "Extended-release formulation opportunities for chronic disease management"

**Key Modifications:**
- Deep dive on formulation patents
- CMC and bioequivalence requirements
- Patient preference data
- Manufacturing feasibility analysis

---

### 4. **Fixed-Dose Combination** (8 stages, combination products)
**Triggers:** Keywords like "combination", "fixed-dose", "FDC", "polypill"

**Example Queries:**
- "Fixed-dose combination opportunities for cardiovascular disease"
- "Synergistic drug combinations for diabetes management"

**Key Modifications:**
- Drug-drug interaction analysis
- Comparative effectiveness studies
- FDC approval precedents
- Combination therapy market analysis

---

### 5. **Pediatric Indication Development** (8 stages, pediatric focus)
**Triggers:** Keywords like "pediatric", "children", "adolescent", "pediatric exclusivity"

**Example Queries:**
- "Pediatric exclusivity opportunities for adult-approved drugs"
- "Developing age-appropriate formulations for children"

**Key Modifications:**
- 6-month pediatric exclusivity focus
- Age-appropriate formulations
- Pediatric study design considerations
- Pediatric disease burden assessment

---

## Stage Structure

Each analysis includes these comprehensive stages:

### Stage 1: Market Context
- Global market challenges
- Competitive landscape
- Pricing pressures
- Strategic imperatives
- **Data Sources:** IQVIA, Evaluate Pharma, FDA statistics

### Stage 2: Opportunity Mapping
- Therapeutic areas with unmet needs
- Underserved patient populations
- Disease burden analysis
- Market access opportunities
- **Data Sources:** ClinicalTrials.gov, GARD, NORD, disease organizations

### Stage 3: Molecule Screening
- FDA-approved molecule screening
- Safety profiles and mechanisms
- Off-label use patterns
- PK/PD favorability
- **Data Sources:** FDA Orange Book, DrugBank, PubMed

### Stage 4: Regulatory Pathways
- 505(b)(2) vs. EMA hybrid pathway
- Clinical development requirements
- Regulatory precedents
- Timeline and risk assessment
- **Data Sources:** FDA/EMA guidance, recent approvals

### Stage 5: Intellectual Property
- Freedom to operate (FTO)
- Formulation patent opportunities
- Method of use patents
- Exclusivity timeline projections
- **Data Sources:** USPTO, Google Patents, Orange Book

### Stage 6: Market Potential
- Addressable market size
- 5-year revenue projections
- Pricing strategy
- ROI and breakeven analysis
- **Data Sources:** IQVIA forecasts, CMS data, ICER analyses

### Stage 7: Real-World Evidence
- Existing supportive RWE
- Post-marketing surveillance
- Pragmatic trial opportunities
- HEOR planning
- **Data Sources:** FAERS, CMS claims, patient registries

### Stage 8: Strategic Roadmap
- Prioritized opportunities (Go/No-Go)
- 18-24 month development plan
- Resource requirements
- Risk mitigation strategies
- **Synthesis:** All previous stages

---

## Output Quality Features

### 📊 Data Recency
- Prioritizes 2023-2025 data
- Notes when older sources are used
- Focuses on forward-looking 2025-2030 horizon

### 📝 Citation Standards
- Every data point cited as [Source, Year]
- Authoritative sources prioritized
- 180+ recognized pharmaceutical/regulatory domains

### 📈 Quantification
- Market sizes in $B
- Development costs ($10-50M for 505(b)(2))
- Timelines (months to approval)
- Patient populations (epidemiology)
- ROI and NPV projections

### 🎯 Strategic Focus
- Executive-ready language
- Actionable recommendations
- Go/No-Go decision frameworks
- Risk/benefit balanced view

### 📋 Structure
- Clear H2 section headings
- Markdown tables for comparisons
- Timeline visualizations
- Bullet-focused summaries

---

## Example Query Flow

```javascript
// User query
"Perform a deep research analysis on how a pharmaceutical company 
can develop value-added products by repurposing approved molecules"

// System automatically:
1. Classifies query → drugRepurposingAnalysis
2. Applies 8-stage template
3. Generates structured synthesis prompt
4. Searches 180+ authoritative sources
5. Deduplicates and ranks results
6. Synthesizes comprehensive analysis

// Output: 8-stage executive report with:
- Market analysis (Stage 1)
- Opportunity identification (Stage 2)
- Molecule candidates (Stage 3)
- Regulatory strategy (Stage 4)
- IP protection (Stage 5)
- Financial projections (Stage 6)
- RWE plan (Stage 7)
- Strategic roadmap (Stage 8)
```

---

## Authoritative Data Sources

The system prioritizes 180+ verified sources across 20+ tiers:

### Tier 1: FDA Regulatory (0.94-0.96)
- FDA.gov/drugs
- AccessData.FDA.gov
- ClinicalTrials.gov
- Orange Book
- FAERS

### Tier 2: Drug Databases (0.88-0.93)
- DrugBank
- PubChem
- Pharos
- KEGG
- Reactome

### Tier 3: Literature (0.91-0.95)
- PubMed
- PubMed Central
- Cochrane Library
- Google Scholar
- Scopus

### Tier 4: Market Intelligence (0.75-0.89)
- IQVIA
- Evaluate Pharma
- Fierce Pharma

### Tier 5: Patents (0.87-0.92)
- USPTO
- Google Patents
- Espacenet

### Tier 6: Disease Organizations (0.83-0.92)
- NCI (cancer.gov)
- NINDS (neurological)
- NIAID (infectious disease)
- GARD/NORD (rare diseases)
- Professional societies

---

## Benefits

### For R&D Teams
✅ Consistent analytical framework across projects
✅ Comprehensive literature coverage
✅ Regulatory pathway clarity
✅ IP strategy guidance

### For Business Development
✅ Market sizing and forecasts
✅ Competitive landscape analysis
✅ Partnership opportunity identification
✅ ROI projections

### For Regulatory Affairs
✅ Pathway recommendations (505(b)(2) vs. full NDA)
✅ Precedent analysis
✅ Timeline projections
✅ Risk assessments

### For Strategic Planning
✅ 8-stage decision framework
✅ Prioritized opportunities
✅ Resource allocation guidance
✅ 18-24 month roadmaps

---

## Technical Implementation

### Backend Integration
```javascript
// config/researchPrompts.js
- 5 research templates
- Query classification logic
- Stage definitions with objectives
- Data source recommendations
- Output format specifications

// server.js
- Automatic template detection
- Dynamic prompt generation
- Authority-based source ranking
- Deduplication and synthesis
```

### Query Classification
The system uses regex pattern matching to detect:
- Drug repurposing keywords
- Rare disease indicators
- Formulation development terms
- Combination therapy mentions
- Pediatric indication signals

### Prompt Engineering
Each template includes:
- Stage objectives
- Recommended data sources
- Expected outputs
- Quality criteria
- Writing style guidelines

---

## Best Practices

### For Users
1. **Be specific** about therapeutic areas
2. **Mention timeframes** (e.g., "2023-2025 data")
3. **Include context** (e.g., "for emerging biotech company")
4. **Request quantification** when needed

### For Queries
✅ Good: "Analyze orphan drug repurposing opportunities for rare neurological disorders with focus on 505(b)(2) pathway"

❌ Too vague: "Tell me about drug development"

### For Follow-ups
- Ask for specific stage deep-dives
- Request competitive analysis
- Query about specific molecules
- Explore alternative strategies

---

## Future Enhancements

### Planned Features
- [ ] Custom stage templates
- [ ] Industry-specific variations (biotech vs. big pharma)
- [ ] Geographic focus (US, EU, Japan)
- [ ] Therapeutic area specialization
- [ ] Real-time data integration

### Under Consideration
- Query refinement suggestions
- Multi-molecule comparison mode
- Competitive intelligence alerts
- Regulatory update tracking

---

## Support & Feedback

For questions, suggestions, or custom template requests:
- Review `config/researchPrompts.js` for template definitions
- Check server logs for query classification results
- Monitor synthesis endpoint for prompt variations

---

## Version History

**v1.0** (Current)
- 5 core research templates
- 8-stage analysis framework
- 180+ authoritative sources
- Automatic query classification
- Citation-rich synthesis

---

**Last Updated:** October 2025
