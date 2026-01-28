/**
 * Dynamic Output Structuring - Layer 4 of ACRF
 * Intent-driven output format generation
 */

class DynamicOutputStructure {
  constructor() {
    // Define output structure templates for different query intents
  }

  /**
   * Build output structure based on query analysis
   * ALWAYS returns comprehensive 12-stage strategic roadmap structure
   */
  buildOutputStructure(analysis) {
    // Always use comprehensive 12-stage structure for deep market research
    return this._comprehensiveMarketResearchStructure();
  }

  /**
   * Comprehensive Pharmaceutical Research Structure (12 stages) - ALWAYS USED
   * Based on industry best practices for drug repurposing analysis (2025 Edition)
   */
  _comprehensiveMarketResearchStructure() {
    return {
      format: 'comprehensive_pharmaceutical_research',
      stages: [
        {
          title: 'Stage 1: Market Landscape & Competitive Context',
          description: 'Describe current state of global generic pharmaceutical market (2023-2025), analyze patent cliff dynamics and upcoming exclusivity expirations, assess competitive saturation and price erosion trends, benchmark company position and market share vs competitors, review regulatory environment by region.',
          data_sources: 'IQVIA market intelligence, FDA Orange Book/commercial patent datasets, Evaluate Pharma reports, Competitor annual reports, Patent expiration calendars',
          required_elements: ['Market size (USD, CAGR)', 'Top patent cliff opportunities', 'Competitive intensity metrics', 'Margin pressure analysis', 'Regulatory environment summary']
        },
        {
          title: 'Stage 2: Unmet Medical Needs & Disease Burden',
          description: 'Identify therapeutic areas with highest unmet medical needs, quantify disease epidemiology (incidence, prevalence, mortality), assess treatment failures, burden of illness, and impact on patients/society, map underserved populations and limiters in current standard of care.',
          data_sources: 'ClinicalTrials.gov trial landscape, GARD, NORD, Orphanet for rare diseases, CDC/WHO disease burden datasets, EHR/real-world databases (AHRQ, CMS), Published meta-analyses',
          required_elements: ['Priority therapeutic areas ranked by opportunity', 'Patient population size/demographics', 'Treatment landscape and gaps', 'Burden of illness metrics']
        },
        {
          title: 'Stage 3: Candidate Molecule Discovery & Screening',
          description: 'Screen FDA-approved molecules for repurposing potential, evaluate mechanism of action, safety, and off-target effects, assess off-label use literature/evidence, leverage AI-driven target prediction (where available).',
          data_sources: 'FDA Orange Book and Drugs@FDA, DrugBank mechanisms and indications, PubMed real-world literature, ClinicalTrials.gov for repurposing trials, AI/ML platforms (BenevolentAI, Recursion, Exscientia)',
          required_elements: ['Shortlist of 5-10 candidate molecules', 'Scientific and mechanistic rationale', 'Known safety/adverse event profiles', 'Off-label use and PK/PD fit']
        },
        {
          title: 'Stage 4: Regulatory Pathways & Approval Strategy',
          description: 'Compare 505(b)(2), 505(b)(1), and 505(j) requirements, assess regulatory precedents and expedited program eligibility, design bridging strategies for bioequivalence, project regulatory timelines and risks.',
          data_sources: 'FDA/EMA guidance documents, Recent 505(b)(2) approvals (2023-2025), Regulatory intelligence databases, Premier Consulting/FDA CDER approval stats',
          required_elements: ['Recommended regulatory pathway and region', 'Clinical development program outline', 'Timeline to approval (target: 3-7 years)', 'Regulatory risk assessment']
        },
        {
          title: 'Stage 5: Safety Pharmacology & Mechanistic Risk Assessment',
          description: 'Review clinical and mechanism-based safety data, analyze adverse events using post-marketing surveillance (FAERS, ROR/PRR/EBGM), identify safety gaps and mitigation strategies, plan post-launch pharmacovigilance monitoring.',
          data_sources: 'Product labeling and summary characteristics, Published safety data, FAERS adverse event database, Nonclinical/ICH S7A/S7B guidance',
          required_elements: ['Comprehensive safety profile', 'Signal analysis for new indications', 'Identified safety gaps and monitoring plan']
        },
        {
          title: 'Stage 6: Intellectual Property & Freedom-to-Operate',
          description: 'Conduct FTO search and patent landscape analysis, identify patentability for formulations, use, combinations, assess patent thickets and litigation risk, project exclusivity timeline and licensing opportunities.',
          data_sources: 'USPTO, Google Patents, Espacenet, FDA Orange Book patent status, Lens.org patent analytics, DrugPatentWatch litigation insights',
          required_elements: ['FTO opinion/summary', 'Patent landscape and white-space map', 'Exclusivity projections (3-7 years post-launch)', 'Licensing/invalidity/design-around opportunities']
        },
        {
          title: 'Stage 7: Mechanistic Validation & Biomarker Strategy',
          description: 'Establish mechanistic rationale linking drug and indication, identify biomarkers for patient stratification, develop companion diagnostic/precision medicine plan, assess need for nonclinical mechanistic studies.',
          data_sources: 'Gene/protein/pathway databases (TCGA, KEGG, Reactome), Published biomarker studies, Transcriptome/association studies, CDx literature',
          required_elements: ['Mechanistic linkage document', 'Biomarker panel for stratification', 'Companion diagnostic plan', 'Clinical pharmacology implications']
        },
        {
          title: 'Stage 8: Clinical Trial Design & Evidence Generation',
          description: 'Plan Phase 2/POC and pivotal Phase 3 trials, define endpoints aligned with HEOR/patient-reported outcomes, develop comparative effectiveness research strategy, integrate adaptive designs/real-world enrichment.',
          data_sources: 'FDA clinical guidance, ICER/NICE/HTA body requirements, Published comparator trials and endpoint best practices, EHR registries for pragmatic trial design',
          required_elements: ['Phase 2/3 trial protocol summaries', 'Endpoint/pro outcome rationale', 'Comparator and enrichment strategy', 'Real-world/pragmatic trial outline']
        },
        {
          title: 'Stage 9: Real-World Evidence & Health Economics Outcomes Research (HEOR)',
          description: 'Develop cost-effectiveness and budget impact models, compile real-world evidence from claims/EHR/registries, map payer value drivers and market access barriers, plan CER/data generation for launch differentiation.',
          data_sources: 'CMS claims, Optum/Truven EHR datasets, ICER/HTA submissions, Published HEOR/CER studies, Patient outcome registries',
          required_elements: ['CEA + BIM analyses', 'RWE summary and gaps', 'Payer value proposition document', 'Post-market evidence generation plan']
        },
        {
          title: 'Stage 10: Competitive Landscape & Market Positioning',
          description: 'Competitive product matrix analysis, identify analog products and outcomes, evaluate pricing/reimbursement strategy and market share, develop differentiation plan.',
          data_sources: 'IQVIA/Grand View/Evaluate Pharma forecasts, Competitor product/PBM formulary data, Pricing studies, Market access reports',
          required_elements: ['Competitive comparison tables', 'Market analog analysis', 'Pricing/reimbursement strategy', 'Market share and differentiation plan']
        },
        {
          title: 'Stage 11: Manufacturing, Scale-Up & Supply Chain',
          description: 'Assess manufacturing feasibility/COGS for new formulations, evaluate supply chain risks/CMO partnerships, develop CMC/Quality by Design plan, project manufacturing/scale-up timelines.',
          data_sources: 'Internal/external CMO benchmarking, FDA/EMA CMC guidance, Industry process/COGS data, Supply chain intelligence',
          required_elements: ['Manufacturing feasibility and COGS projection', 'Supply chain risk assessment', 'CMC/specification optimization plan', 'Scale-up roadmap']
        },
        {
          title: 'Stage 12: Strategic Roadmap & Go/No-Go Decision',
          description: 'Apply quantitative scoring framework for opportunity prioritization, synthesize analysis and make Go/No-Go recommendations, map 18-24 month development roadmap and resource requirements, identify critical success factors and risk mitigation strategies.',
          data_sources: 'All previous stage outputs, Financial modeling, NPV, IRR, RAPOS calculators, Industry development benchmarks, Board/executive priorities',
          required_elements: ['Go/No-Go prioritized ranking', 'Development roadmap with milestones', 'Resource/budget plan (FTEs, $10-50M for 505(b)(2))', 'Critical success factors/KPI dashboard', 'Executive summary for board review']
        }
      ],
      length: 'comprehensive',
      detail_level: 'expert',
      requires_tables: true,
      requires_quantification: true,
      focus_areas: ['repurposing', '505(b)(2)', 'orphan_drugs', 'rare_disease', 'market_access', 'regulatory_strategy']
    };
  }

  /**
   * Exploratory structure (5-6 stages) - DEPRECATED, kept for reference
   */
  _exploratoryStructure() {
    return {
      format: 'exploratory',
      stages: [
        {
          title: 'Market Landscape & Opportunity Gaps',
          description: 'Overview of current market dynamics and unmet needs'
        },
        {
          title: 'Candidate Identification',
          description: '5-8 potential molecules or approaches with brief overview'
        },
        {
          title: 'Preliminary Unmet Need Assessment',
          description: 'Key gaps in current therapeutic options'
        },
        {
          title: 'Key Questions for Deeper Exploration',
          description: 'Areas requiring additional research and validation'
        },
        {
          title: 'Next Steps & Follow-up Research',
          description: 'Recommended actions and information gaps to address'
        }
      ],
      length: 'concise',
      detail_level: 'moderate'
    };
  }

  /**
   * Analytical structure (6-7 stages)
   */
  _analyticalStructure() {
    return {
      format: 'analytical',
      stages: [
        {
          title: 'Executive Summary',
          description: 'Key findings and recommendations'
        },
        {
          title: 'Comparative Analysis',
          description: 'Detailed comparison of options with evidence'
        },
        {
          title: 'Mechanistic Evaluation',
          description: 'Scientific rationale and MOA analysis'
        },
        {
          title: 'Clinical Evidence Review',
          description: 'Efficacy and safety data synthesis'
        },
        {
          title: 'Regulatory & Commercial Considerations',
          description: 'Approval pathways and market potential'
        },
        {
          title: 'Risk-Benefit Assessment',
          description: 'Comprehensive evaluation of risks vs rewards'
        },
        {
          title: 'Recommendations',
          description: 'Prioritized recommendations with supporting rationale'
        }
      ],
      length: 'detailed',
      detail_level: 'deep'
    };
  }

  /**
   * Validation structure (5-6 stages)
   */
  _validationStructure() {
    return {
      format: 'validation',
      stages: [
        {
          title: 'Feasibility Assessment',
          description: 'Technical and practical feasibility evaluation'
        },
        {
          title: 'Evidence Gaps & Limitations',
          description: 'Identification of missing data and uncertainties'
        },
        {
          title: 'Risk Analysis',
          description: 'Comprehensive risk identification and categorization'
        },
        {
          title: 'Mitigation Strategies',
          description: 'Specific actions to address identified risks'
        },
        {
          title: 'Success Criteria & Validation Plan',
          description: 'Metrics and next steps for validation'
        },
        {
          title: 'Go/No-Go Recommendation',
          description: 'Clear recommendation with decision framework'
        }
      ],
      length: 'focused',
      detail_level: 'deep'
    };
  }

  /**
   * Prioritization structure (4-5 stages)
   */
  _prioritizationStructure() {
    return {
      format: 'prioritization',
      stages: [
        {
          title: 'Evaluation Framework',
          description: 'Criteria and weighting for comparison'
        },
        {
          title: 'Comparative Matrix',
          description: 'Side-by-side comparison of all options'
        },
        {
          title: 'Top Opportunities (Ranked)',
          description: 'Top 3-5 options with detailed rationale'
        },
        {
          title: 'Quick Wins vs Long-term Bets',
          description: 'Strategic categorization and portfolio view'
        },
        {
          title: 'Recommendation & Next Actions',
          description: 'Clear prioritization with implementation steps'
        }
      ],
      length: 'concise',
      detail_level: 'moderate',
      requires_tables: true
    };
  }

  /**
   * Strategic roadmap structure (8-9 stages) - Most comprehensive
   */
  _strategicRoadmapStructure() {
    return {
      format: 'strategic_roadmap',
      stages: [
        {
          title: 'Stage 1: Market Context & Competitive Dynamics',
          description: 'Comprehensive market analysis with competitive landscape'
        },
        {
          title: 'Stage 2: Opportunity Mapping & Unmet Needs',
          description: 'Detailed unmet need assessment with patient journey analysis'
        },
        {
          title: 'Stage 3: Molecule Screening & Mechanism Validation',
          description: 'In-depth mechanistic analysis and molecule selection'
        },
        {
          title: 'Stage 4: Regulatory Pathways & Approval Strategy',
          description: 'Regulatory strategy with pathway analysis and timeline'
        },
        {
          title: 'Stage 5: IP Strategy & Exclusivity Planning',
          description: 'Patent landscape and protection strategy'
        },
        {
          title: 'Stage 6: Market Potential & Financial Viability',
          description: 'Detailed market sizing, pricing, and financial modeling'
        },
        {
          title: 'Stage 7: Real-World Evidence & Payer Strategy',
          description: 'RWE generation plan and market access strategy'
        },
        {
          title: 'Stage 8: Strategic Roadmap & Resource Allocation',
          description: 'Comprehensive development plan with milestones and resources'
        },
        {
          title: 'Stage 9: Risk Management & Contingency Planning',
          description: 'Risk mitigation and decision checkpoints'
        }
      ],
      length: 'comprehensive',
      detail_level: 'expert'
    };
  }

  /**
   * Inject dimension-specific sections based on research needs
   */
  _injectDimensionSections(structure, analysis) {
    const dimensions = analysis.research_dimensions;
    const depthFlag = analysis.depth_flag;

    // Only inject for moderate to expert depth
    if (depthFlag === 'shallow') {
      return structure;
    }

    // Clone structure to avoid mutation
    const enhancedStructure = JSON.parse(JSON.stringify(structure));

    // IP strategy injection
    if (dimensions.includes('intellectual_property') && !structure.stages.some(s => s.title.includes('IP'))) {
      enhancedStructure.stages.push({
        title: 'Intellectual Property Strategy',
        description: 'Patent landscape, FTO analysis, and protection opportunities',
        injected: true
      });
    }

    // RWE injection
    if (dimensions.includes('real_world_evidence') && !structure.stages.some(s => s.title.includes('RWE') || s.title.includes('Real-World'))) {
      enhancedStructure.stages.push({
        title: 'Real-World Evidence Strategy',
        description: 'RWE generation plan and observational study design',
        injected: true
      });
    }

    // Manufacturing/CMC injection
    if (dimensions.includes('manufacturing') && depthFlag !== 'shallow') {
      enhancedStructure.stages.push({
        title: 'Manufacturing & CMC Considerations',
        description: 'Manufacturing strategy, scale-up, and supply chain',
        injected: true
      });
    }

    return enhancedStructure;
  }

  /**
   * Generate formatting instructions based on structure
   */
  generateFormattingInstructions(structure) {
    let instructions = `\n\n**OUTPUT FORMAT REQUIREMENTS FOR PHARMACEUTICAL RESEARCH:**\n\n`;

    instructions += `**Analysis Framework:** ${structure.stages.length}-stage comprehensive pharmaceutical research\n`;
    instructions += `**Detail Level:** ${structure.detail_level} (suitable for pharmaceutical executives and R&D strategists)\n`;
    instructions += `**Length:** ${structure.length} with extensive quantification\n\n`;

    instructions += `**REQUIRED SECTIONS (${structure.stages.length} Stages):**\n\n`;
    structure.stages.forEach((stage, index) => {
      instructions += `## ${stage.title}\n`;
      instructions += `**Objective:** ${stage.description}\n`;
      if (stage.data_sources) {
        instructions += `**Priority Data Sources:** ${stage.data_sources}\n`;
      }
      if (stage.required_elements && stage.required_elements.length > 0) {
        instructions += `**Required Elements:** ${stage.required_elements.join(', ')}\n`;
      }
      instructions += `\n`;
    });

    // Pharmaceutical-specific formatting requirements
    instructions += `\n**MANDATORY FORMATTING STANDARDS:**\n\n`;
    instructions += `**Structure:**\n`;
    instructions += `- Use ## for stage titles (Stage 1, Stage 2, etc.)\n`;
    instructions += `- Use ### for major subsections within each stage\n`;
    instructions += `- Use #### for detailed breakdowns\n`;
    instructions += `- Separate stages with horizontal rules (---)\n\n`;

    instructions += `**Quantification Requirements:**\n`;
    instructions += `- Market sizes in $B (billions) with CAGR %\n`;
    instructions += `- Patient populations with prevalence/incidence rates\n`;
    instructions += `- Development costs ($10-50M range for 505(b)(2))\n`;
    instructions += `- Timeline estimates in months\n`;
    instructions += `- Revenue projections for 5 years\n`;
    instructions += `- ROI and NPV calculations where applicable\n`;
    instructions += `- Peak sales estimates\n`;
    instructions += `- Pricing ranges ($10K-$100K+ for specialty drugs)\n\n`;

    instructions += `**Table Requirements:**\n`;
    instructions += `- Stage 1: Competitive landscape table (Company | Product | Market Share | Pricing | Key Strengths)\n`;
    instructions += `- Stage 2: Disease burden metrics table (Indication | Prevalence | Incidence | Mortality | Current SOC)\n`;
    instructions += `- Stage 3: Candidate molecules comparison table (Drug | MOA | Safety Profile | Off-Label Use | Status)\n`;
    instructions += `- Stage 4: Regulatory pathways comparison table (Pathway | Requirements | Timeline | Precedents)\n`;
    instructions += `- Stage 5: Safety profile table (Adverse Event | Frequency | Severity | Monitoring)\n`;
    instructions += `- Stage 6: Patent landscape table (Patent | Holder | Expiry Date | Exclusivity Period | FTO Impact)\n`;
    instructions += `- Stage 8: Clinical trial design table (Phase | N | Endpoints | Duration | Comparator)\n`;
    instructions += `- Stage 9: HEOR analysis table (Model | QALY | ICER | Cost Savings)\n`;
    instructions += `- Stage 10: Competitive positioning table (Product | Pricing | Market Share | Differentiation)\n`;
    instructions += `- Stage 11: Manufacturing cost table (Component | COGS | Scale-Up Timeline | Risk)\n`;
    instructions += `- Stage 12: Risk matrix table (Risk | Likelihood | Impact | Mitigation Strategy | Contingency)\n\n`;

    instructions += `**Citation Standards:**\n`;
    instructions += `- Cite every data point: [Source, Year]\n`;
    instructions += `- Prioritize 2023-2025 data when available\n`;
    instructions += `- Use authoritative sources: FDA, ClinicalTrials.gov, PubMed, IQVIA, etc.\n`;
    instructions += `- Note data limitations or older sources explicitly\n\n`;

    instructions += `**Regulatory Pathway Specifics:**\n`;
    instructions += `- Clearly state 505(b)(2) vs. traditional NDA recommendation\n`;
    instructions += `- Include Fast Track, Breakthrough, Priority Review eligibility\n`;
    instructions += `- Mention Orphan Drug designation if applicable (7-year exclusivity)\n`;
    instructions += `- Note pediatric exclusivity opportunities (+6 months)\n`;
    instructions += `- Reference regulatory precedents with drug names and approval years\n\n`;

    instructions += `**IP Strategy Requirements:**\n`;
    instructions += `- Freedom-to-operate (FTO) assessment\n`;
    instructions += `- Patent expiry dates for key competitors\n`;
    instructions += `- Formulation patent opportunities\n`;
    instructions += `- Method-of-use patent potential\n`;
    instructions += `- Total exclusivity period calculation (patent + regulatory)\n\n`;

    instructions += `**Commercial Analysis Standards:**\n`;
    instructions += `- Addressable market = prevalence × target population × pricing\n`;
    instructions += `- Market penetration assumptions (Year 1-5: realistic percentages)\n`;
    instructions += `- Reimbursement landscape analysis (Medicare, Medicaid, private)\n`;
    instructions += `- ICER cost-effectiveness threshold consideration\n`;
    instructions += `- Competitive positioning vs. standard of care\n\n`;

    instructions += `**Strategic Recommendations Format:**\n`;
    instructions += `- Clear Go/No-Go recommendation with supporting rationale\n`;
    instructions += `- Top 3 opportunities ranked by priority\n`;
    instructions += `- 18-24 month development roadmap with specific milestones\n`;
    instructions += `- Resource requirements (budget, FTEs, partnerships)\n`;
    instructions += `- Risk matrix with mitigation strategies\n`;
    instructions += `- Key decision checkpoints\n\n`;

    instructions += `**Writing Style:**\n`;
    instructions += `- Executive-ready language appropriate for C-suite and R&D leaders\n`;
    instructions += `- Balance technical depth with business implications\n`;
    instructions += `- Use active voice and clear recommendations\n`;
    instructions += `- Avoid excessive jargon but maintain scientific accuracy\n`;
    instructions += `- Highlight actionable insights in bullet points\n`;
    instructions += `- Bold key metrics and findings\n\n`;

    instructions += `**Quality Standards:**\n`;
    instructions += `- Every claim must be evidence-based with citation\n`;
    instructions += `- Acknowledge uncertainties and data gaps\n`;
    instructions += `- Present balanced view (pros and cons)\n`;
    instructions += `- Include alternative perspectives where relevant\n`;
    instructions += `- Note competitive intelligence\n`;
    instructions += `- Provide context for all numbers (comparators, benchmarks)\n\n`;

    return instructions;
  }
}

module.exports = DynamicOutputStructure;
