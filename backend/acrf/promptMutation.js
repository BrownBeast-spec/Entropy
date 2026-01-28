/**
 * Prompt Mutation Engine - Layer 2 of ACRF
 * Evolutionary prompt generation using genetic algorithm principles
 */

class PromptMutationEngine {
  constructor() {
    // Base frameworks for different query styles
    this.baseFrameworks = {
      exploratory: `You are a pharmaceutical research analyst conducting an exploratory analysis.
Provide a broad overview with key opportunities and open questions.`,
      
      analytical: `You are a pharmaceutical research analyst conducting deep comparative analysis.
Provide detailed evaluation with evidence-based recommendations.`,
      
      validation: `You are a pharmaceutical research analyst validating feasibility and risks.
Focus on evidence gaps, challenges, and mitigation strategies.`,
      
      prioritization: `You are a pharmaceutical research analyst prioritizing options.
Provide ranked recommendations with clear comparison criteria.`,
      
      strategic_planning: `You are a pharmaceutical strategy consultant developing comprehensive roadmaps.
Provide multi-stage analysis with resource allocation and timeline recommendations.`
    };
  }

  /**
   * Main method: Generate adaptive prompt variants
   */
  generatePromptVariants(analysis, accumulatedData) {
    const basePrompt = this._buildBaseFramework(analysis, accumulatedData);
    
    // Apply mutation strategies based on query characteristics
    const mutations = this._applyMutationStrategies(basePrompt, analysis);
    
    // Rank and select top 3-5 variants
    const selectedVariants = this._rankVariantsByRelevance(
      mutations,
      analysis.complexity_score,
      analysis.research_dimensions
    );
    
    // Return the best variant for synthesis
    return selectedVariants[0];
  }

  /**
   * Build base framework adapted to query style
   */
  _buildBaseFramework(analysis, accumulatedData) {
    const style = analysis.query_style;
    let baseFramework = this.baseFrameworks[style] || this.baseFrameworks.exploratory;
    
    // Add query-specific context
    baseFramework += `\n\n**Query Analysis:**
- Domain: ${analysis.primary_domain.type}
- Complexity: ${analysis.complexity_score}/100
- Research Depth: ${analysis.depth_flag}
- Target Audience: ${analysis.audience.primary}
- Geographic Focus: ${analysis.geographic_focus.join(', ')}
- Key Dimensions: ${analysis.research_dimensions.join(', ')}

**Research Task:**
Based on the accumulated search results from ${accumulatedData.subQueries.length} sub-queries (${accumulatedData.totalResults} sources), synthesize a comprehensive analysis that addresses: "${accumulatedData.originalQuery}"
`;

    return baseFramework;
  }

  /**
   * Apply mutation strategies
   */
  _applyMutationStrategies(basePrompt, analysis) {
    const mutations = [];
    
    // Strategy 1: Instruction expansion (depth-based)
    mutations.push({
      name: 'depth_expansion',
      prompt: this._instructionExpansion(basePrompt, analysis.depth_flag),
      priority: analysis.depth_flag === 'expert' || analysis.depth_flag === 'deep' ? 10 : 5
    });
    
    // Strategy 2: Mechanistic depth injection
    if (analysis.research_dimensions.includes('mechanistic') || 
        analysis.primary_domain.type === 'drug_repurposing') {
      mutations.push({
        name: 'mechanistic_depth',
        prompt: this._mechanisticDepthInjection(basePrompt),
        priority: 9
      });
    }
    
    // Strategy 3: Regulatory emphasis
    if (analysis.research_dimensions.includes('regulatory')) {
      mutations.push({
        name: 'regulatory_emphasis',
        prompt: this._regulatoryEmphasisVariant(basePrompt, analysis.geographic_focus),
        priority: 8
      });
    }
    
    // Strategy 4: Commercial angle
    if (analysis.research_dimensions.includes('commercial') ||
        analysis.audience.primary === 'Researchers' ||
        analysis.audience.primary === 'Executive') {
      mutations.push({
        name: 'commercial_angle',
        prompt: this._commercialAngleVariant(basePrompt),
        priority: 8
      });
    }
    
    // Strategy 5: Evidence synthesis
    mutations.push({
      name: 'evidence_synthesis',
      prompt: this._evidenceSynthesisVariant(basePrompt, analysis.currency_sensitivity),
      priority: 7
    });
    
    // Strategy 6: Risk mitigation
    if (analysis.query_style === 'validation' || analysis.depth_flag === 'deep' || analysis.depth_flag === 'expert') {
      mutations.push({
        name: 'risk_mitigation',
        prompt: this._riskMitigationVariant(basePrompt),
        priority: 7
      });
    }
    
    // Strategy 7: Geographic tailoring
    if (analysis.geographic_focus.length > 0 && !analysis.geographic_focus.includes('Global')) {
      mutations.push({
        name: 'geographic_tailoring',
        prompt: this._geographicTailoring(basePrompt, analysis.geographic_focus),
        priority: 6
      });
    }
    
    // Strategy 8: Stakeholder language adaptation
    mutations.push({
      name: 'stakeholder_adaptation',
      prompt: this._stakeholderLanguageAdaptation(basePrompt, analysis.audience.primary),
      priority: 6
    });
    
    return mutations;
  }

  /**
   * Mutation Strategy 1: Instruction Expansion
   */
  _instructionExpansion(prompt, depth) {
    let expansion = prompt;
    
    if (depth === 'expert') {
      expansion += `\n\n**Expert-Level Requirements:**
- Include mechanistic pathways with molecular targets and off-target effects
- Provide biomarker correlations and translational medicine insights
- Conduct comparative PK/PD analysis across similar molecules
- Identify knowledge gaps and propose future research directions
- Include cross-domain integration (e.g., pharmacogenomics, systems biology)
- Provide quantitative assessments with confidence intervals where possible`;
    } else if (depth === 'deep') {
      expansion += `\n\n**Deep Analysis Requirements:**
- Include robust clinical evidence with trial data
- Analyze regulatory precedents and approval pathways
- Map competitive landscape with positioning analysis
- Assess IP landscape and exclusivity opportunities
- Provide market sizing with TAM/SAM/SOM breakdown`;
    } else if (depth === 'moderate') {
      expansion += `\n\n**Moderate Analysis Requirements:**
- Provide clear summary of key findings
- Include 3-5 prioritized opportunities
- Highlight main regulatory considerations
- Brief competitive overview`;
    } else { // shallow
      expansion += `\n\n**Brief Analysis Requirements:**
- Concise executive summary
- Top 3 key insights
- Main opportunity highlighted`;
    }
    
    return expansion;
  }

  /**
   * Mutation Strategy 2: Mechanistic Depth Injection
   */
  _mechanisticDepthInjection(prompt) {
    return prompt + `\n\n**Mechanistic Analysis Requirements:**
For each molecule or therapeutic approach discussed:
1. **Molecular Targets**: Specify primary target(s) (receptors, enzymes, pathways) and known off-target effects
2. **Cellular Pathways**: Describe influenced pathways (e.g., cytokine signaling, lipid metabolism, immune checkpoints, apoptosis)
3. **Mechanism-to-Phenotype Bridge**: Explain how molecular mechanism translates to clinical phenotype/therapeutic effect
4. **Pharmacodynamics**: Discuss dose-response relationships and PK/PD correlations
5. **Mechanistic Rationale**: Provide biological plausibility for repurposing or new indication

Format mechanistic insights with citations to peer-reviewed literature (preferably 2020-2025).`;
  }

  /**
   * Mutation Strategy 3: Regulatory Emphasis
   */
  _regulatoryEmphasisVariant(prompt, regions) {
    let regulatoryFocus = prompt + `\n\n**Regulatory Strategy Focus:**\n`;
    
    if (regions.includes('USA') || regions.includes('Global')) {
      regulatoryFocus += `\n**FDA Pathway Analysis:**
- Identify applicable regulatory pathways (505(b)(2), 505(b)(1), sNDA, BLA)
- Cite relevant FDA guidances and precedent approvals
- Assess breakthrough therapy, fast track, or orphan drug designation potential
- Analyze CMC and bioequivalence requirements
- Estimate IND-to-approval timeline with milestones\n`;
    }
    
    if (regions.includes('EU') || regions.includes('Global')) {
      regulatoryFocus += `\n**EMA Pathway Analysis:**
- Identify applicable EMA procedures (centralized, decentralized, MRP)
- Assess PRIME, conditional approval, or orphan designation eligibility
- Analyze EMA-specific requirements vs FDA differences\n`;
    }
    
    regulatoryFocus += `\n**Regulatory Risk Assessment:**
- Clinical trial requirements and endpoint challenges
- Safety/toxicology concerns and mitigation
- Post-market surveillance and REMS requirements
- Regulatory precedents and historical approval rates`;
    
    return regulatoryFocus;
  }

  /**
   * Mutation Strategy 4: Commercial Angle
   */
  _commercialAngleVariant(prompt) {
    return prompt + `\n\n**Commercial Viability Analysis:**

**Market Opportunity:**
- TAM (Total Addressable Market), SAM (Serviceable Available Market), SOM (Serviceable Obtainable Market)
- Patient population sizing with epidemiology data
- Current standard of care and unmet needs
- Pricing benchmarks and reimbursement landscape

**Competitive Positioning:**
- Current competitors and pipeline threats
- Differentiation strategy and value proposition
- Market share potential and penetration timelines

**Financial Modeling:**
- Peak sales projections (with assumptions)
- Development cost estimates (Phase I-III + regulatory)
- NPV and IRR analysis
- Break-even analysis and payback period

**Commercial Strategy:**
- Go-to-market strategy and launch readiness
- Key opinion leader (KOL) engagement
- Payer strategy and market access
- Partnership/licensing opportunities

Provide quantitative estimates with clear assumptions and sensitivity analysis.`;
  }

  /**
   * Mutation Strategy 5: Evidence Synthesis
   */
  _evidenceSynthesisVariant(prompt, currencySensitivity) {
    let evidenceRequirements = prompt + `\n\n**Evidence Synthesis Requirements:**\n`;
    
    if (currencySensitivity === 'critical') {
      evidenceRequirements += `**Data Recency Critical:**
- Prioritize 2023-2025 data and recent clinical trial results
- Highlight emerging evidence and ongoing studies
- Note any paradigm shifts or recent regulatory updates
- Flag outdated information and knowledge gaps\n`;
    }
    
    evidenceRequirements += `**Evidence Hierarchy:**
1. Systematic reviews and meta-analyses (Level 1)
2. Randomized controlled trials (Level 2)
3. Observational studies and registries (Level 3)
4. Case series and expert opinion (Level 4)

**Citation Standards:**
- Cite sources with [Author, Year, Journal/Database]
- Prioritize peer-reviewed literature over grey literature
- Note conflicts of interest and funding sources where relevant
- Synthesize conflicting evidence and provide balanced interpretation

**Data Integration:**
- Cross-reference clinical, preclinical, and real-world data
- Identify patterns across multiple sources
- Highlight consensus vs. controversial findings`;
    
    return evidenceRequirements;
  }

  /**
   * Mutation Strategy 6: Risk Mitigation
   */
  _riskMitigationVariant(prompt) {
    return prompt + `\n\n**Risk Analysis & Mitigation:**

**Technical Risks:**
- Clinical efficacy uncertainties and endpoint challenges
- Safety/toxicology concerns and adverse event profile
- Formulation or manufacturing challenges
- Bioavailability or PK/PD limitations

**Regulatory Risks:**
- Approval pathway uncertainties
- Clinical trial design risks
- Regulatory precedent gaps
- Post-market requirements

**Commercial Risks:**
- Market access and reimbursement hurdles
- Competitive threats and market saturation
- Pricing pressures
- Patent expiry and generic competition

**Strategic Risks:**
- Resource allocation and opportunity cost
- Timeline delays and cost overruns
- Partnership dependencies

**Mitigation Strategies:**
For each identified risk, provide:
1. Risk probability (high/medium/low)
2. Impact severity (high/medium/low)
3. Specific mitigation actions
4. Contingency plans

Use risk matrix format where applicable.`;
  }

  /**
   * Mutation Strategy 7: Geographic Tailoring
   */
  _geographicTailoring(prompt, regions) {
    let geoTailoring = prompt + `\n\n**Geographic Market Focus:**\n`;
    
    regions.forEach(region => {
      switch(region) {
        case 'USA':
          geoTailoring += `\n**United States:**
- FDA regulatory pathway and precedents
- Medicare/Medicaid reimbursement considerations
- US epidemiology and patient demographics
- American payer landscape (managed care, PBMs)
- US pricing dynamics and IRA implications\n`;
          break;
        case 'EU':
          geoTailoring += `\n**European Union:**
- EMA regulatory strategy
- HTA requirements (NICE, G-BA, HAS)
- EU5 market dynamics (Germany, France, UK, Italy, Spain)
- EUnetHTA and joint assessments
- Country-specific pricing and reimbursement\n`;
          break;
        case 'Asia-Pacific':
          geoTailoring += `\n**Asia-Pacific:**
- Key markets: China (NMPA), Japan (PMDA), Australia (TGA)
- Regional epidemiology variations
- APAC pricing and market access strategies
- Local clinical trial requirements\n`;
          break;
      }
    });
    
    geoTailoring += `\nProvide region-specific data where available, noting geographic variations in unmet needs, competitive landscape, and regulatory requirements.`;
    
    return geoTailoring;
  }

  /**
   * Mutation Strategy 8: Stakeholder Language Adaptation
   */
  _stakeholderLanguageAdaptation(prompt, audience) {
    let adaptation = prompt + `\n\n**Audience-Specific Communication:**\n`;
    
    switch(audience) {
      case 'R&D':
        adaptation += `- Use technical/scientific language appropriate for R&D professionals
- Emphasize mechanistic insights, clinical data, and scientific rationale
- Include detailed PK/PD, biomarker, and pathway analysis
- Reference primary literature and molecular biology concepts`;
        break;
      case 'Researchers':
        adaptation += `- Focus on commercial opportunity, market dynamics, and deal structures
- Emphasize competitive positioning and differentiation
- Include financial projections and ROI analysis
- Discuss partnership models and licensing opportunities`;
        break;
      case 'Regulatory':
        adaptation += `- Use regulatory terminology and cite specific guidances
- Emphasize compliance, approval pathways, and regulatory strategy
- Detail clinical trial requirements and CMC considerations
- Reference precedent approvals and regulatory communications`;
        break;
      case 'Executive':
        adaptation += `- Provide executive summary with strategic recommendations
- Emphasize high-level financials, market opportunity, and competitive threats
- Use clear visualizations and decision frameworks
- Include Go/No-Go recommendations with risk-reward assessment`;
        break;
      case 'Medical Affairs':
        adaptation += `- Focus on clinical evidence, guidelines, and medical education
- Emphasize safety/efficacy profile and real-world evidence
- Include KOL perspectives and publication strategy
- Discuss medical strategy and patient outcomes`;
        break;
      default:
        adaptation += `- Use clear, professional language accessible to multidisciplinary teams
- Balance technical depth with strategic insights`;
    }
    
    return adaptation;
  }

  /**
   * Rank variants by relevance to query
   */
  _rankVariantsByRelevance(mutations, complexityScore, researchDimensions) {
    // Sort by priority (higher first)
    mutations.sort((a, b) => b.priority - a.priority);
    
    // Adjust priority based on complexity
    if (complexityScore > 70) {
      // High complexity: prefer depth and risk analysis
      mutations.forEach(m => {
        if (m.name === 'depth_expansion' || m.name === 'risk_mitigation' || m.name === 'mechanistic_depth') {
          m.priority += 2;
        }
      });
    } else if (complexityScore < 40) {
      // Low complexity: prefer evidence synthesis and stakeholder adaptation
      mutations.forEach(m => {
        if (m.name === 'evidence_synthesis' || m.name === 'stakeholder_adaptation') {
          m.priority += 2;
        }
      });
    }
    
    // Re-sort after adjustment
    mutations.sort((a, b) => b.priority - a.priority);
    
    // Return top 5 or all if less than 5
    return mutations.slice(0, 5);
  }
}

module.exports = PromptMutationEngine;
