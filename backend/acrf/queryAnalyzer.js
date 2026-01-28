/**
 * Adaptive Query Analyzer - Layer 1 of ACRF
 * Multi-dimensional query analysis for context-aware research
 */

class AdaptiveQueryAnalyzer {
  constructor() {
    // Domain detection patterns
    this.domainPatterns = {
      drug_repurposing: /\b(repurpos\w*|reposition\w*|new indication|alternative use|off-label)\b/i,
      orphan_drug: /\b(orphan|rare disease|ultra-rare|small patient population)\b/i,
      formulation_505b2: /\b(505\(b\)\(2\)|formulation|dosage form|bioavailability|PK enhancement)\b/i,
      fixed_dose_combination: /\b(combination|fixed dose|FDC|co-formulation|dual therapy)\b/i,
      pediatric_extension: /\b(pediatric|children|adolescent|neonatal|infant)\b/i,
      lifecycle_management: /\b(lifecycle|patent extension|exclusivity|line extension)\b/i,
      generic_strategy: /\b(generic|biosimilar|paragraph IV|ANDA|bioequivalence)\b/i,
      novel_indication: /\b(new indication|expanded indication|label expansion)\b/i
    };

    // Research dimension patterns
    this.dimensionPatterns = {
      regulatory: /\b(FDA|EMA|regulatory|approval|submission|IND|NDA|pathway)\b/i,
      intellectual_property: /\b(patent|IP|exclusivity|protection|freedom to operate|FTO)\b/i,
      commercial: /\b(market|revenue|ROI|commercial|sales|pricing|reimbursement)\b/i,
      clinical: /\b(clinical trial|efficacy|safety|Phase|endpoint|biomarker)\b/i,
      mechanistic: /\b(mechanism|MOA|pathway|target|receptor|molecular)\b/i,
      competitive: /\b(competitor|landscape|positioning|benchmark|alternative)\b/i,
      manufacturing: /\b(manufacturing|CMC|scale-up|production|GMP)\b/i,
      real_world_evidence: /\b(RWE|real-world|observational|registry|claims data)\b/i
    };

    // Depth indicators
    this.depthIndicators = {
      expert: /\b(comprehensive|detailed|in-depth|exhaustive|deep dive|strategic roadmap)\b/i,
      deep: /\b(analyze|evaluate|assess|compare|develop strategy)\b/i,
      moderate: /\b(overview|summarize|identify|find|explore)\b/i,
      shallow: /\b(quick|brief|simple|list|what are|name)\b/i
    };

    // Audience indicators
    this.audienceIndicators = {
      'R&D': /\b(mechanism|clinical|preclinical|target|pathway|efficacy|safety)\b/i,
      'Researchers': /\b(market|commercial|partnership|licensing|deal|acquisition)\b/i,
      'Regulatory': /\b(FDA|EMA|approval|submission|compliance|regulatory strategy)\b/i,
      'Executive': /\b(strategic|investment|ROI|decision|priority|portfolio)\b/i,
      'Medical Affairs': /\b(evidence|publication|KOL|medical education|guidelines)\b/i
    };

    // Query style patterns
    this.stylePatterns = {
      analytical: /\b(analyze|compare|evaluate|assess|contrast|differentiate)\b/i,
      exploratory: /\b(explore|discover|identify|find|search for|what are)\b/i,
      validation: /\b(validate|verify|confirm|check|feasibility|can we)\b/i,
      prioritization: /\b(best|top|prioritize|rank|which|recommend)\b/i,
      strategic_planning: /\b(strategy|roadmap|plan|approach|framework|timeline)\b/i
    };

    // Geographic patterns
    this.geoPatterns = {
      'USA': /\b(US|USA|United States|FDA|American)\b/i,
      'EU': /\b(EU|Europe|European|EMA|Germany|France|UK)\b/i,
      'Asia-Pacific': /\b(Asia|APAC|China|Japan|Korea|India|Australia)\b/i,
      'Latin America': /\b(Latin America|Brazil|Mexico|Argentina)\b/i,
      'Global': /\b(global|worldwide|international|multi-region)\b/i
    };
  }

  /**
   * Main analysis method - detects all query dimensions
   */
  analyzeQuery(queryText, userContext = {}) {
    const analysis = {
      primary_domain: this.detectPrimaryDomain(queryText),
      research_dimensions: this.extractSecondaryDimensions(queryText),
      complexity_score: this.calculateComplexity(queryText),
      depth_flag: this.determineResearchDepth(queryText),
      currency_sensitivity: this.assessDataRecencyNeed(queryText),
      audience: this.inferStakeholderType(queryText),
      geographic_focus: this.extractRegions(queryText),
      query_style: this.classifyInteractionStyle(queryText),
      metadata: {
        query_length: queryText.length,
        word_count: queryText.split(/\s+/).length,
        has_specific_molecule: this.hasSpecificMolecule(queryText),
        has_specific_disease: this.hasSpecificDisease(queryText),
        timestamp: new Date().toISOString()
      }
    };

    // Add user context if provided
    if (userContext.previous_queries) {
      analysis.context = {
        is_follow_up: true,
        query_chain_length: userContext.previous_queries.length
      };
    }

    return analysis;
  }

  /**
   * Detect primary pharmaceutical domain
   */
  detectPrimaryDomain(query) {
    const scores = {};
    let maxScore = 0;
    let primaryDomain = 'general_pharmaceutical';

    for (const [domain, pattern] of Object.entries(this.domainPatterns)) {
      const matches = query.match(pattern);
      if (matches) {
        scores[domain] = matches.length;
        if (matches.length > maxScore) {
          maxScore = matches.length;
          primaryDomain = domain;
        }
      }
    }

    return {
      type: primaryDomain,
      confidence: maxScore > 0 ? Math.min(maxScore * 0.3, 1.0) : 0.5,
      alternative_domains: Object.keys(scores).filter(d => d !== primaryDomain && scores[d] > 0)
    };
  }

  /**
   * Extract all relevant research dimensions
   */
  extractSecondaryDimensions(query) {
    const dimensions = [];

    for (const [dimension, pattern] of Object.entries(this.dimensionPatterns)) {
      if (pattern.test(query)) {
        dimensions.push(dimension);
      }
    }

    return dimensions.length > 0 ? dimensions : ['clinical', 'regulatory']; // Default dimensions
  }

  /**
   * Calculate query complexity (0-100 scale)
   */
  calculateComplexity(query) {
    let score = 0;

    // Factor 1: Query length
    const wordCount = query.split(/\s+/).length;
    score += Math.min(wordCount * 2, 30);

    // Factor 2: Number of dimensions
    const dimensions = this.extractSecondaryDimensions(query);
    score += dimensions.length * 8;

    // Factor 3: Specific entities (molecules, diseases)
    if (this.hasSpecificMolecule(query)) score += 15;
    if (this.hasSpecificDisease(query)) score += 15;

    // Factor 4: Conjunctions (multiple requirements)
    const conjunctions = (query.match(/\b(and|with|including|plus|also)\b/gi) || []).length;
    score += conjunctions * 5;

    // Factor 5: Comparative language
    if (/\b(compare|versus|vs|better than|alternative to)\b/i.test(query)) {
      score += 10;
    }

    return Math.min(Math.round(score), 100);
  }

  /**
   * Determine research depth required
   */
  determineResearchDepth(query) {
    // Check in order of specificity
    if (this.depthIndicators.expert.test(query)) return 'expert';
    if (this.depthIndicators.deep.test(query)) return 'deep';
    if (this.depthIndicators.shallow.test(query)) return 'shallow';
    
    // Default based on complexity
    const complexity = this.calculateComplexity(query);
    if (complexity > 70) return 'deep';
    if (complexity > 40) return 'moderate';
    return 'shallow';
  }

  /**
   * Assess how critical data recency is
   */
  assessDataRecencyNeed(query) {
    const recencyKeywords = {
      critical: /\b(latest|recent|2024|2025|current|emerging|novel|new)\b/i,
      high: /\b(updated|modern|contemporary|today)\b/i,
      moderate: /\b(existing|established|approved)\b/i
    };

    if (recencyKeywords.critical.test(query)) return 'critical';
    if (recencyKeywords.high.test(query)) return 'high';
    if (recencyKeywords.moderate.test(query)) return 'moderate';
    
    return 'standard';
  }

  /**
   * Infer stakeholder audience type
   */
  inferStakeholderType(query) {
    const scores = {};

    for (const [audience, pattern] of Object.entries(this.audienceIndicators)) {
      if (pattern.test(query)) {
        scores[audience] = (query.match(pattern) || []).length;
      }
    }

    const topAudience = Object.keys(scores).reduce((a, b) => 
      scores[a] > scores[b] ? a : b, 
      'R&D' // default
    );

    return {
      primary: topAudience,
      confidence: scores[topAudience] ? Math.min(scores[topAudience] * 0.25, 1.0) : 0.5,
      secondary: Object.keys(scores).filter(a => a !== topAudience && scores[a] > 0)
    };
  }

  /**
   * Extract geographic focus regions
   */
  extractRegions(query) {
    const regions = [];

    for (const [region, pattern] of Object.entries(this.geoPatterns)) {
      if (pattern.test(query)) {
        regions.push(region);
      }
    }

    // Default to USA if no region specified but mentions FDA/regulatory
    if (regions.length === 0 && /\b(FDA|regulatory|approval)\b/i.test(query)) {
      regions.push('USA');
    }

    return regions.length > 0 ? regions : ['Global'];
  }

  /**
   * Classify interaction style
   */
  classifyInteractionStyle(query) {
    for (const [style, pattern] of Object.entries(this.stylePatterns)) {
      if (pattern.test(query)) {
        return style;
      }
    }

    return 'exploratory'; // default
  }

  /**
   * Helper: Check if query mentions specific molecule
   */
  hasSpecificMolecule(query) {
    // Common drug name patterns (generic/brand)
    const drugPattern = /\b([A-Z][a-z]+(mab|nib|stat|pril|olol|azole|cillin|mycin|vir))\b/;
    return drugPattern.test(query);
  }

  /**
   * Helper: Check if query mentions specific disease
   */
  hasSpecificDisease(query) {
    const diseasePatterns = [
      /\b(cancer|carcinoma|sarcoma|leukemia|lymphoma)\b/i,
      /\b(diabetes|hypertension|asthma|COPD|arthritis)\b/i,
      /\b(lupus|Crohn's|psoriasis|eczema)\b/i,
      /\b(Alzheimer|Parkinson|multiple sclerosis|MS)\b/i
    ];

    return diseasePatterns.some(pattern => pattern.test(query));
  }

  /**
   * Generate analysis summary for logging
   */
  summarizeAnalysis(analysis) {
    return {
      domain: analysis.primary_domain.type,
      complexity: analysis.complexity_score,
      depth: analysis.depth_flag,
      dimensions: analysis.research_dimensions.length,
      style: analysis.query_style,
      audience: analysis.audience.primary
    };
  }
}

module.exports = AdaptiveQueryAnalyzer;
