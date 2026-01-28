const DrugBankSearch = require('./drugbank-search');

/**
 * Enhanced DrugBank Multi-Drug Search
 * Extracts multiple drug names from queries and retrieves comprehensive data
 */
class DrugBankMultiSearch extends DrugBankSearch {
  constructor(dbPath) {
    super(dbPath);
  }

  /**
   * Extract potential drug names from a query
   * Uses heuristics and common drug naming patterns
   */
  extractDrugNames(query) {
    const drugNames = [];
    
    // Common patterns for drug mentions
    const patterns = [
      // Direct mentions with quotes
      /"([^"]+)"/g,
      
      // Capitalized words (potential drug names)
      /\b([A-Z][a-z]+(?:umab|mab|nib|tinib|ciclib|pril|sartan|olol|dipine|statin|cillin|cycline|floxacin|mycin|tidine|prazole|afil|oxib|imod|azole|vir|setron))\b/g,
      
      // Words ending in common drug suffixes
      /\b(\w+(?:umab|mab|nib|tinib|ciclib|pril|sartan|olol|dipine|statin|cillin|cycline|floxacin|mycin|tidine|prazole|afil|oxib|imod|azole|vir|setron))\b/gi,
      
      // Known drug name patterns (generic names)
      /\b([a-z]{3,}(?:ide|ine|ol|ate|one|ium|cin|zole|vir|pine))\b/gi
    ];

    // Extract using patterns
    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(query)) !== null) {
        const name = match[1];
        // Filter out common words that match patterns
        if (name && name.length >= 3 && !this.isCommonWord(name)) {
          drugNames.push(name);
        }
      }
    });

    // Also look for comparison keywords
    const comparisonMatch = query.match(/compare\s+(\w+)\s+(?:and|with|vs|versus)\s+(\w+)/i);
    if (comparisonMatch) {
      drugNames.push(comparisonMatch[1], comparisonMatch[2]);
    }

    // Remove duplicates (case-insensitive)
    const uniqueDrugs = [...new Set(drugNames.map(d => d.toLowerCase()))]
      .map(d => {
        // Find original casing
        return drugNames.find(name => name.toLowerCase() === d) || d;
      });

    return uniqueDrugs;
  }

  /**
   * Filter out common English words that might match drug patterns
   */
  isCommonWord(word) {
    const commonWords = [
      'the', 'and', 'for', 'with', 'from', 'that', 'this', 'have', 'what',
      'when', 'where', 'which', 'while', 'compare', 'between', 'medicine',
      'drug', 'indication', 'disease', 'treatment', 'therapy', 'patient',
      'clinical', 'trial', 'study', 'research', 'analysis', 'repurpose',
      'repurposing', 'potential', 'candidate', 'molecule', 'compound',
      'provide', 'your', 'rationale', 'evidence', 'literature', 'trials', 'highlight', 'patent', 'commercial', 'risks'
    ];
    return commonWords.includes(word.toLowerCase());
  }

  /**
   * Enhanced multi-drug search
   * Extracts drug names from query and searches for each
   * @param {string} query - Search query
   * @param {number} limit - Maximum results per drug
   * @returns {Promise<Object>} Comprehensive multi-drug results
   */
  async multiDrugSearch(query, limit = 5) {
    await this.initialize();
    
    try {
      console.log(`[DRUGBANK-MULTI] Processing query: "${query}"`);
      
      // Extract potential drug names
      const extractedDrugNames = this.extractDrugNames(query);
      console.log(`[DRUGBANK-MULTI] Extracted drug names: ${extractedDrugNames.join(', ') || 'none'}`);
      
      // Also do general smart search
      const generalSearch = await this.smartSearch(query, limit);
      
      // Search for each extracted drug name
      const drugSpecificSearches = await Promise.all(
        extractedDrugNames.map(async (drugName) => {
          console.log(`[DRUGBANK-MULTI] Searching for drug: ${drugName}`);
          const results = await this.searchDrugsByName(drugName, 3);
          return {
            searchTerm: drugName,
            results: results,
            found: results.length > 0
          };
        })
      );

      // Combine all results
      const allResults = [];
      const drugMap = new Map(); // To deduplicate by drugbank_id
      
      // Add general search results
      generalSearch.results.forEach(drug => {
        if (!drugMap.has(drug.drugbank_id)) {
          drugMap.set(drug.drugbank_id, drug);
          allResults.push(drug);
        }
      });
      
      // Add drug-specific results
      drugSpecificSearches.forEach(search => {
        search.results.forEach(drug => {
          if (!drugMap.has(drug.drugbank_id)) {
            drugMap.set(drug.drugbank_id, drug);
            allResults.push(drug);
          }
        });
      });

      console.log(`[DRUGBANK-MULTI] Total unique drugs found: ${allResults.length}`);

      return {
        query: query,
        extractedDrugNames: extractedDrugNames,
        generalSearchType: generalSearch.search_type,
        drugSpecificSearches: drugSpecificSearches.filter(s => s.found),
        resultCount: allResults.length,
        results: allResults.slice(0, limit * 2) // Return more results for comprehensive analysis
      };
    } catch (error) {
      console.error('[DRUGBANK-MULTI] Error in multi-drug search:', error);
      return {
        query: query,
        extractedDrugNames: [],
        error: error.message,
        results: []
      };
    }
  }

  /**
   * Batch search for multiple drug names
   * @param {Array<string>} drugNames - Array of drug names
   * @param {boolean} includeDetails - Whether to fetch full details
   * @returns {Promise<Array>} Array of drug results
   */
  async batchDrugSearch(drugNames, includeDetails = false) {
    await this.initialize();
    
    try {
      console.log(`[DRUGBANK-BATCH] Searching for ${drugNames.length} drugs...`);
      
      const results = await Promise.all(
        drugNames.map(async (drugName) => {
          const drugs = await this.searchDrugsByName(drugName, 1);
          
          if (drugs.length > 0 && includeDetails) {
            // Get full details for the top match
            const details = await this.getDrugDetails(drugs[0].drugbank_id);
            return details;
          }
          
          return drugs[0] || null;
        })
      );

      // Filter out null results
      const foundDrugs = results.filter(d => d !== null);
      
      console.log(`[DRUGBANK-BATCH] Found ${foundDrugs.length}/${drugNames.length} drugs`);
      
      return foundDrugs;
    } catch (error) {
      console.error('[DRUGBANK-BATCH] Error in batch search:', error);
      return [];
    }
  }

  /**
   * Comprehensive drug comparison
   * Extracts and compares multiple drugs mentioned in query
   * @param {string} query - Comparison query
   * @returns {Promise<Object>} Detailed comparison data
   */
  async compareDrugs(query) {
    await this.initialize();
    
    try {
      const extractedDrugNames = this.extractDrugNames(query);
      
      if (extractedDrugNames.length < 2) {
        console.log('[DRUGBANK-COMPARE] Not enough drugs found for comparison');
        return {
          query: query,
          comparisonType: 'insufficient_drugs',
          drugsFound: extractedDrugNames,
          comparison: null
        };
      }

      console.log(`[DRUGBANK-COMPARE] Comparing drugs: ${extractedDrugNames.join(' vs ')}`);
      
      // Get detailed information for each drug
      const drugDetails = await this.batchDrugSearch(extractedDrugNames, true);
      
      if (drugDetails.length < 2) {
        return {
          query: query,
          comparisonType: 'drugs_not_found',
          requestedDrugs: extractedDrugNames,
          foundDrugs: drugDetails.map(d => d.name),
          comparison: null
        };
      }

      // Build comparison structure
      const comparison = {
        drugs: drugDetails.map(drug => ({
          name: drug.name,
          drugbank_id: drug.drugbank_id,
          indication: drug.indication,
          mechanism_of_action: drug.mechanism_of_action,
          pharmacodynamics: drug.pharmacodynamics,
          groups: drug.groups,
          categories: drug.categories,
          targets: drug.targets?.length || 0,
          interactions: drug.drug_interactions?.length || 0,
          half_life: drug.half_life,
          route_of_administration: drug.route_of_administration
        })),
        commonTargets: this.findCommonTargets(drugDetails),
        interactionsBetween: await this.checkDrugDrugInteractions(drugDetails)
      };

      return {
        query: query,
        comparisonType: 'detailed_comparison',
        drugsCompared: drugDetails.map(d => d.name),
        comparison: comparison
      };
    } catch (error) {
      console.error('[DRUGBANK-COMPARE] Error in drug comparison:', error);
      return {
        query: query,
        error: error.message,
        comparison: null
      };
    }
  }

  /**
   * Find common targets between multiple drugs
   */
  findCommonTargets(drugDetails) {
    if (drugDetails.length < 2) return [];
    
    const targetSets = drugDetails.map(drug => 
      new Set((drug.targets || []).map(t => t.name))
    );
    
    // Find intersection of all target sets
    const commonTargets = [...targetSets[0]].filter(target =>
      targetSets.every(set => set.has(target))
    );
    
    return commonTargets;
  }

  /**
   * Check for drug-drug interactions between provided drugs
   */
  async checkDrugDrugInteractions(drugDetails) {
    const interactions = [];
    
    for (let i = 0; i < drugDetails.length; i++) {
      for (let j = i + 1; j < drugDetails.length; j++) {
        const drug1 = drugDetails[i];
        const drug2 = drugDetails[j];
        
        // Check if drug2 is in drug1's interaction list
        const interaction = drug1.drug_interactions?.find(
          int => int.name?.toLowerCase() === drug2.name?.toLowerCase()
        );
        
        if (interaction) {
          interactions.push({
            drug1: drug1.name,
            drug2: drug2.name,
            description: interaction.description
          });
        }
      }
    }
    
    return interactions;
  }
}

module.exports = DrugBankMultiSearch;
