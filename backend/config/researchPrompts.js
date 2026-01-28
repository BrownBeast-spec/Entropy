/**
 * Enhanced Research Prompt Templates for Drug Repurposing Analysis
 * Comprehensive real-world and research-validated framework (2025 Edition)
 */
const enhancedResearchPrompts = {
  // Core Drug Repurposing Analysis Template (12 stages, expanded)
  drugRepurposingAnalysis: {
    title: "Comprehensive Drug Repurposing Strategy Analysis with Real-World Market Assessment",
    complexity: "advanced",
    stages: 12,
    structure: [
      {
        stage: 1,
        name: "Market Landscape & Competitive Context",
        objectives: [
          "Describe current state of global generic pharmaceutical market (2023-2025)",
          "Analyze patent cliff dynamics and upcoming exclusivity expirations",
          "Assess competitive saturation and price erosion trends",
          "Benchmark company’s position and market share vs competitors",
          "Review regulatory environment by region"
        ],
        dataSources: [
          "IQVIA market intelligence",
          "FDA Orange Book/commercial patent datasets",
          "Evaluate Pharma reports",
          "Competitor annual reports",
          "Patent expiration calendars"
        ],
        expectedOutputs: [
          "Market size (USD, CAGR)",
          "Top patent cliff opportunities",
          "Competitive intensity metrics",
          "Margin pressure analysis",
          "Regulatory environment summary"
        ]
      },
      {
        stage: 2,
        name: "Unmet Medical Needs & Disease Burden",
        objectives: [
          "Identify therapeutic areas with highest unmet medical needs",
          "Quantify disease epidemiology (incidence, prevalence, mortality)",
          "Assess treatment failures, burden of illness, and impact on patients/society",
          "Map underserved populations and limiters in current standard of care"
        ],
        dataSources: [
          "ClinicalTrials.gov trial landscape",
          "GARD, NORD, Orphanet for rare diseases",
          "CDC/WHO disease burden datasets",
          "EHR/real-world databases (AHRQ, CMS)",
          "Published meta-analyses"
        ],
        expectedOutputs: [
          "Priority therapeutic areas ranked by opportunity",
          "Patient population size/demographics",
          "Treatment landscape and gaps",
          "Burden of illness metrics"
        ]
      },
      {
        stage: 3,
        name: "Candidate Molecule Discovery & Screening",
        objectives: [
          "Screen FDA-approved molecules for repurposing potential",
          "Evaluate mechanism of action, safety, and off-target effects",
          "Assess off-label use literature/evidence",
          "Leverage AI-driven target prediction (where available)"
        ],
        dataSources: [
          "FDA Orange Book and Drugs@FDA",
          "DrugBank mechanisms and indications",
          "PubMed real-world literature",
          "ClinicalTrials.gov for repurposing trials",
          "AI/ML platforms (BenevolentAI, Recursion, Exscientia)"
        ],
        expectedOutputs: [
          "Shortlist of 5-10 candidate molecules",
          "Scientific and mechanistic rationale",
          "Known safety/adverse event profiles",
          "Off-label use and PK/PD fit"
        ]
      },
      {
        stage: 4,
        name: "Regulatory Pathways & Approval Strategy",
        objectives: [
          "Compare 505(b)(2), 505(b)(1), and 505(j) requirements",
          "Assess regulatory precedents and expedited program eligibility",
          "Design bridging strategies for bioequivalence",
          "Project regulatory timelines and risks"
        ],
        dataSources: [
          "FDA/EMA guidance documents",
          "Recent 505(b)(2) approvals (2023-2025)",
          "Regulatory intelligence databases",
          "Premier Consulting/FDA CDER approval stats"
        ],
        expectedOutputs: [
          "Recommended regulatory pathway and region",
          "Clinical development program outline",
          "Timeline to approval (target: 3-7 years)",
          "Regulatory risk assessment"
        ]
      },
      {
        stage: 5,
        name: "Safety Pharmacology & Mechanistic Risk Assessment",
        objectives: [
          "Review clinical and mechanism-based safety data",
          "Analyze adverse events using post-marketing surveillance (FAERS, ROR/PRR/EBGM)",
          "Identify safety gaps and mitigation strategies",
          "Plan post-launch pharmacovigilance monitoring"
        ],
        dataSources: [
          "Product labeling and summary characteristics",
          "Published safety data",
          "FAERS adverse event database",
          "Nonclinical/ICH S7A/S7B guidance"
        ],
        expectedOutputs: [
          "Comprehensive safety profile",
          "Signal analysis for new indications",
          "Identified safety gaps and monitoring plan"
        ]
      },
      {
        stage: 6,
        name: "Intellectual Property & Freedom-to-Operate",
        objectives: [
          "Conduct FTO search and patent landscape analysis",
          "Identify patentability for formulations, use, combinations",
          "Assess patent thickets and litigation risk",
          "Project exclusivity timeline and licensing opportunities"
        ],
        dataSources: [
          "USPTO, Google Patents, Espacenet",
          "FDA Orange Book patent status",
          "Lens.org patent analytics",
          "DrugPatentWatch litigation insights"
        ],
        expectedOutputs: [
          "FTO opinion/summary",
          "Patent landscape and white-space map",
          "Exclusivity projections (3-7 years post-launch)",
          "Licensing/invalidity/design-around opportunities"
        ]
      },
      {
        stage: 7,
        name: "Mechanistic Validation & Biomarker Strategy",
        objectives: [
          "Establish mechanistic rationale linking drug and indication",
          "Identify biomarkers for patient stratification",
          "Develop companion diagnostic/precision medicine plan",
          "Assess need for nonclinical mechanistic studies"
        ],
        dataSources: [
          "Gene/protein/pathway databases (TCGA, KEGG, Reactome)",
          "Published biomarker studies",
          "Transcriptome/association studies",
          "CDx literature"
        ],
        expectedOutputs: [
          "Mechanistic linkage document",
          "Biomarker panel for stratification",
          "Companion diagnostic plan",
          "Clinical pharmacology implications"
        ]
      },
      {
        stage: 8,
        name: "Clinical Trial Design & Evidence Generation",
        objectives: [
          "Plan Phase 2/POC and pivotal Phase 3 trials",
          "Define endpoints aligned with HEOR/patient-reported outcomes",
          "Develop comparative effectiveness research strategy",
          "Integrate adaptive designs/real-world enrichment"
        ],
        dataSources: [
          "FDA clinical guidance",
          "ICER/NICE/HTA body requirements",
          "Published comparator trials and endpoint best practices",
          "EHR registries for pragmatic trial design"
        ],
        expectedOutputs: [
          "Phase 2/3 trial protocol summaries",
          "Endpoint/pro outcome rationale",
          "Comparator and enrichment strategy",
          "Real-world/pragmatic trial outline"
        ]
      },
      {
        stage: 9,
        name: "Real-World Evidence & Health Economics Outcomes Research (HEOR)",
        objectives: [
          "Develop cost-effectiveness and budget impact models",
          "Compile real-world evidence from claims/EHR/registries",
          "Map payer value drivers and market access barriers",
          "Plan CER/data generation for launch differentiation"
        ],
        dataSources: [
          "CMS claims, Optum/Truven EHR datasets",
          "ICER/HTA submissions",
          "Published HEOR/CER studies",
          "Patient outcome registries"
        ],
        expectedOutputs: [
          "CEA + BIM analyses",
          "RWE summary and gaps",
          "Payer value proposition document",
          "Post-market evidence generation plan"
        ]
      },
      {
        stage: 10,
        name: "Competitive Landscape & Market Positioning",
        objectives: [
          "Competitive product matrix analysis",
          "Identify analog products and outcomes",
          "Evaluate pricing/reimbursement strategy and market share",
          "Develop differentiation plan"
        ],
        dataSources: [
          "IQVIA/Grand View/Evaluate Pharma forecasts",
          "Competitor product/PBM formulary data",
          "Pricing studies",
          "Market access reports"
        ],
        expectedOutputs: [
          "Competitive comparison tables",
          "Market analog analysis",
          "Pricing/reimbursement strategy",
          "Market share and differentiation plan"
        ]
      },
      {
        stage: 11,
        name: "Manufacturing, Scale-Up & Supply Chain",
        objectives: [
          "Assess manufacturing feasibility/COGS for new formulations",
          "Evaluate supply chain risks/CMO partnerships",
          "Develop CMC/Quality by Design plan",
          "Project manufacturing/scale-up timelines"
        ],
        dataSources: [
          "Internal/external CMO benchmarking",
          "FDA/EMA CMC guidance",
          "Industry process/COGS data",
          "Supply chain intelligence"
        ],
        expectedOutputs: [
          "Manufacturing feasibility and COGS projection",
          "Supply chain risk assessment",
          "CMC/specification optimization plan",
          "Scale-up roadmap"
        ]
      },
      {
        stage: 12,
        name: "Strategic Roadmap & Go/No-Go Decision",
        objectives: [
          "Apply quantitative scoring framework for opportunity prioritization",
          "Synthesize analysis and make Go/No-Go recommendations",
          "Map 18-24 month development roadmap and resource requirements",
          "Identify critical success factors and risk mitigation strategies"
        ],
        dataSources: [
          "All previous stage outputs",
          "Financial modeling, NPV, IRR, RAPOS calculators",
          "Industry development benchmarks",
          "Board/executive priorities"
        ],
        expectedOutputs: [
          "Go/No-Go prioritized ranking",
          "Development roadmap with milestones",
          "Resource/budget plan (FTEs, $10-50M for 505(b)(2))",
          "Critical success factors/KPI dashboard",
          "Executive summary for board review"
        ]
      }
    ],
    outputFormat: {
      structure: "12 sections with H2 headings",
      citations: "Required - [Source Name, Year] after every data point",
      dataRecency: "Prioritize 2023-2025 data; note older sources",
      visualizations: "Tables for comparisons, Gantt charts, financial modeling, risk matrices",
      length: "Comprehensive (2000-3000 words per stage)",
      quantification: "Include specific numbers, market sizes, timelines, financials in each stage",
      strategicFocus: "Actionable recommendations and clear Go/No-Go decision points"
    }
  },

  // Specialized Variant 1: Orphan Drug Repurposing
  orphanDrugRepurposing: {
    title: "Orphan Drug Repurposing Strategy",
    focus: "Rare disease indications with regulatory incentives",
    keyModifications: [
      "Emphasize orphan designation benefits (7-year exclusivity, priority review)",
      "Prioritize rare disease databases (GARD, Orphanet, NORD)",
      "Include pediatric rare disease/PDITC considerations",
      "Assess expedited program eligibility (Fast Track, Breakthrough etc.)",
      "Engage patient advocacy/registries for evidence and access"
    ]
  },

  // Specialized Variant 2: Novel Formulation 505(b)(2)
  formulation505b2: {
    title: "Novel Formulation 505(b)(2) Development",
    focus: "Extended-release, abuse-deterrent, patient-centric formulations",
    keyModifications: [
      "Patent/trade secret protection for formulation innovation",
      "Deep dive on CMC, QbD, bioequivalence requirements",
      "Food-effect, alcohol dose-dumping studies (where applicable)",
      "Patient preference/adherence analysis",
      "Manufacturing feasibility/COGS"
    ]
  },

  // Specialized Variant 3: Fixed-Dose Combination
  fixedDoseCombination: {
    title: "Fixed-Dose Combination Product Strategy",
    focus: "Combining approved molecules for improved outcomes",
    keyModifications: [
      "Synergy and drug-drug interaction data",
      "Comparative effectiveness vs. separate administration",
      "Manufacturing complexity (co-manufacturing, supply chain)",
      "Regulatory precedents for FDC approvals",
      "Market analysis of existing combination therapies"
    ]
  },

  // Specialized Variant 4: Pediatric Lifecycle Management
  pediatricLifecycleManagement: {
    title: "Pediatric Indication Development",
    focus: "Extending approved adult drugs to pediatric populations",
    keyModifications: [
      "Pediatric exclusivity opportunities (6-month extension)",
      "Age-appropriate formulations (liquid, taste masking, suspensions)",
      "Pediatric trial design and ethical regulatory factors",
      "Recruitment challenges, adverse event monitoring"
    ]
  },

  // Specialized Variant 5: Oncology Repurposing
  oncologyRepurposing: {
    title: "Oncology Drug Repurposing & Indication Expansion",
    focus: "Expanding cancer drugs to new tumor types/combinations",
    keyModifications: [
      "Basket/umbrella trial designs (multiple tumor types)",
      "Tumor mutational burden (TMB), biomarker-driven therapy",
      "Checkpoint inhibitor/immunotherapy combinations",
      "Surrogate endpoints (ORR, PFS, OS)",
      "Oncology-specific market/pricing/HEOR analysis"
    ]
  },

  // Query Classification Helper
  classifyResearchQuery: (query) => {
    const queryLower = query.toLowerCase();
    if (queryLower.match(/orphan|rare disease|ultra.?rare|orphan designation|undiagnosed|neglected/i)) {
      return 'orphanDrugRepurposing';
    }
    if (queryLower.match(/505\(b\)\(2\)|formulation|extended.?release|abuse.?deterrent|dosage form|liquid suspension|modified release/i)) {
      return 'formulation505b2';
    }
    if (queryLower.match(/combination|fixed.?dose|fdc|polypill|dual therapy|synerg/i)) {
      return 'fixedDoseCombination';
    }
    if (queryLower.match(/pediatric|children|adolescent|neonatal|pediatric exclusivity|child/i)) {
      return 'pediatricLifecycleManagement';
    }
    if (queryLower.match(/cancer|oncology|tumor|checkpoint inhibitor|immunotherapy|metastatic|basket trial|umbrella trial/i)) {
      return 'oncologyRepurposing';
    }
    if (queryLower.match(/repurpos|repositioning|new indication|off.?label|value.?added generic|drug repurpasing/i)) {
      return 'drugRepurposingAnalysis';
    }
    return 'drugRepurposingAnalysis';
  }
};

// Enhanced synthesis prompt generator
function generateStructuredSynthesisPrompt(accumulatedData, templateKey = 'drugRepurposingAnalysis') {
  const template = enhancedResearchPrompts[templateKey];
  if (!template) {
    console.warn(`Template ${templateKey} not found, using default`);
    return generateDefaultSynthesisPrompt(accumulatedData);
  }
  const stageInstructions = template.structure.map((stage, index) => {
    return `
## Stage ${index + 1}: ${stage.name}

**Objectives:**
${stage.objectives.map(obj => `- ${obj}`).join('\n')}

**Key Data Sources to Reference:**
${stage.dataSources.map(ds => `- ${ds}`).join('\n')}

**Required Outputs:**
${stage.expectedOutputs.map(output => `- ${output}`).join('\n')}
`;
  }).join('\n---\n');
  return `
# ${template.title}

You are analyzing drug repurposing opportunities for a pharmaceutical company. Conduct a comprehensive ${template.stages}-stage analysis based on the research data provided.

## Research Context
- **Original Query:** ${accumulatedData.originalQuery}
- **Data Sources:** ${accumulatedData.totalResults} results from ${accumulatedData.subQueries.length} sub-queries
- **Focus:** ${template.focus || 'Comprehensive value-added generic development'}

## Analysis Framework

${stageInstructions}

## Output Requirements

1. **Structure:** Create ${template.stages} distinct sections with clear H2 headings (##)
2. **Citations:** Include [Source, Year] citations for all data points
3. **Data Recency:** Prioritize 2023-2025 data; note when using older sources
4. **Comparisons:** Use markdown tables for side-by-side comparisons
5. **Timelines:** Include development milestone timelines where relevant
6. **Quantification:** Provide specific numbers (market size, costs, timelines)
7. **Strategic Focus:** Each section should drive toward actionable insights

## Writing Style

- **Executive-ready:** Clear, concise, decision-oriented
- **Evidence-based:** Every claim supported by cited sources
- **Balanced:** Present opportunities AND risks/challenges
- **Forward-looking:** Focus on 2025-2030 strategic horizon

## Critical Success Factors

✓ Each stage builds on previous findings
✓ Maintain consistent level of detail across all ${template.stages} stages
✓ Identify 2-3 priority opportunities by final stage
✓ Include both qualitative insights and quantitative projections
✓ Address regulatory, commercial, and scientific feasibility

Begin your analysis now, ensuring comprehensive coverage of all ${template.stages} stages.
`;
}

// Helper function for default synthesis
function generateDefaultSynthesisPrompt(accumulatedData) {
  return `
Synthesize the following research data into a comprehensive analysis.

**Question:** ${accumulatedData.originalQuery}

**Available Data:** ${accumulatedData.totalResults} results from ${accumulatedData.subQueries.length} sub-queries

Structure your response with clear sections, cite sources, and focus on actionable insights.
`;
}

module.exports = {
  enhancedResearchPrompts,
  generateStructuredSynthesisPrompt,
  classifyResearchQuery: enhancedResearchPrompts.classifyResearchQuery
};

