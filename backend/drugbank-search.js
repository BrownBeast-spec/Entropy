const DrugBankDatabase = require('./drugbank-db');

/**
 * DrugBank Search and Query Functions
 */
class DrugBankSearch {
  constructor(dbPath) {
    this.db = new DrugBankDatabase(dbPath);
    this.initialized = false;
  }

  /**
   * Basic sanitization for FTS5 MATCH queries.
   * - Removes punctuation that can break the parser (commas, quotes, etc.)
   * - Collapses multiple spaces
   * - Builds an OR-based token query for better recall
   */
  buildFtsQuery(raw) {
    if (!raw) return '';
    // Remove punctuation (keep alphanumerics and spaces)
    const cleaned = raw
      .replace(/["'`,:;!?()\[\]{}<>/\\]/g, ' ') // remove common punctuators
      .replace(/\s+/g, ' ') // collapse whitespace
      .trim();
    if (!cleaned) return '';
    // Split into tokens, filter out very short and stop words
    const stop = new Set([
      'the','and','for','with','from','that','this','have','what','when','where','which','while',
      'compare','between','medicine','drug','indication','disease','treatment','therapy','patient',
      'clinical','trial','study','research','analysis','repurpose','repurposing','potential',
      'candidate','molecule','compound','provide','your','such','as','any','patent','commercial','risks'
    ]);
    const tokens = cleaned.split(' ').filter(t => t.length > 2 && !stop.has(t.toLowerCase()));
    if (tokens.length === 0) return cleaned; // fallback to cleaned phrase
    // Join tokens with OR to broaden match scope
    return tokens.map(t => t).join(' OR ');
  }

  /**
   * Initialize database connection
   */
  async initialize() {
    if (!this.initialized) {
      await this.db.initialize();
      this.initialized = true;
    }
  }

  /**
   * Search drugs by name (exact or fuzzy match)
   * @param {string} query - Drug name query
   * @param {number} limit - Maximum results
   * @returns {Promise<Array>} Array of drug results
   */
  async searchDrugsByName(query, limit = 10) {
    await this.initialize();
    
    try {
      const ftsQuery = this.buildFtsQuery(query);
      // First try exact match
      let results = await this.db.all(
        `SELECT * FROM drugs WHERE LOWER(name) = LOWER(?) LIMIT ?`,
        [query, 1]
      );

      // If no exact match, try partial match
      if (results.length === 0) {
        results = await this.db.all(
          `SELECT * FROM drugs WHERE LOWER(name) LIKE LOWER(?) LIMIT ?`,
          [`%${query}%`, limit]
        );
      }

      // If still no results, try synonym search
      if (results.length === 0) {
        const synonymResults = await this.db.all(
          `SELECT DISTINCT d.* FROM drugs d 
           JOIN synonyms s ON d.drugbank_id = s.drugbank_id 
           WHERE LOWER(s.synonym) LIKE LOWER(?) LIMIT ?`,
          [`%${query}%`, limit]
        );
        results = synonymResults;
      }

      // If still no results, try full-text search
      if (results.length === 0) {
        try {
          results = await this.db.all(
            `SELECT d.* FROM drugs d 
             JOIN drugs_fts fts ON d.drugbank_id = fts.drugbank_id 
             WHERE drugs_fts MATCH ? LIMIT ?`,
            [ftsQuery, limit]
          );
        } catch (ftsErr) {
          console.warn('[FTS] Name search FTS failed, falling back:', ftsErr.message);
          results = [];
        }
      }

      return await this.enrichDrugResults(results);
    } catch (error) {
      console.error('Error searching drugs by name:', error);
      return [];
    }
  }

  /**
   * Search drugs by indication/disease
   * @param {string} indication - Disease or indication query
   * @param {number} limit - Maximum results
   * @returns {Promise<Array>} Array of drug results
   */
  async searchByIndication(indication, limit = 20) {
    await this.initialize();
    
    try {
      const ftsQuery = this.buildFtsQuery(indication);
      // Search in indication field using full-text search
      let results = [];
      try {
        results = await this.db.all(
          `SELECT d.* FROM drugs d 
           JOIN drugs_fts fts ON d.drugbank_id = fts.drugbank_id 
           WHERE fts.indication MATCH ? 
           ORDER BY rank LIMIT ?`,
          [ftsQuery, limit]
        );
      } catch (ftsErr) {
        console.warn('[FTS] Indication search failed, fallback LIKE:', ftsErr.message);
        results = [];
      }

      // Also search in description if no results
      if (results.length === 0) {
        const descResults = await this.db.all(
          `SELECT * FROM drugs WHERE LOWER(description) LIKE LOWER(?) 
           OR LOWER(indication) LIKE LOWER(?) LIMIT ?`,
          [`%${indication}%`, `%${indication}%`, limit]
        );
        return await this.enrichDrugResults(descResults);
      }

      return await this.enrichDrugResults(results);
    } catch (error) {
      console.error('Error searching by indication:', error);
      return [];
    }
  }

  /**
   * Search drugs by mechanism of action
   * @param {string} mechanism - Mechanism query
   * @param {number} limit - Maximum results
   * @returns {Promise<Array>} Array of drug results
   */
  async searchByMechanism(mechanism, limit = 20) {
    await this.initialize();
    
    try {
      const ftsQuery = this.buildFtsQuery(mechanism);
      // Search using full-text search on mechanism_of_action
      let results = [];
      try {
        results = await this.db.all(
          `SELECT d.* FROM drugs d 
           JOIN drugs_fts fts ON d.drugbank_id = fts.drugbank_id 
           WHERE fts.mechanism_of_action MATCH ? 
           ORDER BY rank LIMIT ?`,
          [ftsQuery, limit]
        );
      } catch (ftsErr) {
        console.warn('[FTS] Mechanism search failed, fallback LIKE:', ftsErr.message);
        results = [];
      }

      // Fallback to partial match
      if (results.length === 0) {
        const fallbackResults = await this.db.all(
          `SELECT * FROM drugs WHERE LOWER(mechanism_of_action) LIKE LOWER(?) LIMIT ?`,
          [`%${mechanism}%`, limit]
        );
        return await this.enrichDrugResults(fallbackResults);
      }

      return await this.enrichDrugResults(results);
    } catch (error) {
      console.error('Error searching by mechanism:', error);
      return [];
    }
  }

  /**
   * Search drugs by target (protein, gene, receptor)
   * @param {string} targetName - Target name query
   * @param {number} limit - Maximum results
   * @returns {Promise<Array>} Array of drug results with target info
   */
  async searchByTarget(targetName, limit = 20) {
    await this.initialize();
    
    try {
      // Search targets and get associated drugs
      const results = await this.db.all(
        `SELECT DISTINCT d.*, t.name as target_name, t.organism, t.actions, t.gene_name
         FROM drugs d 
         JOIN targets t ON d.drugbank_id = t.drugbank_id 
         WHERE LOWER(t.name) LIKE LOWER(?) OR LOWER(t.gene_name) LIKE LOWER(?)
         LIMIT ?`,
        [`%${targetName}%`, `%${targetName}%`, limit]
      );

      return await this.enrichDrugResults(results);
    } catch (error) {
      console.error('Error searching by target:', error);
      return [];
    }
  }

  /**
   * Get drug interactions for a specific drug
   * @param {string} drugName - Drug name
   * @returns {Promise<Object>} Drug with interactions
   */
  async getDrugInteractions(drugName) {
    await this.initialize();
    
    try {
      // Find the drug first
      const drug = await this.db.get(
        `SELECT * FROM drugs WHERE LOWER(name) = LOWER(?) LIMIT 1`,
        [drugName]
      );

      if (!drug) {
        return null;
      }

      // Get all interactions
      const interactions = await this.db.all(
        `SELECT * FROM interactions WHERE drugbank_id = ?`,
        [drug.drugbank_id]
      );

      // Get food interactions
      const foodInteractions = await this.db.all(
        `SELECT interaction FROM food_interactions WHERE drugbank_id = ?`,
        [drug.drugbank_id]
      );

      return {
        ...drug,
        drug_interactions: interactions,
        food_interactions: foodInteractions.map(f => f.interaction)
      };
    } catch (error) {
      console.error('Error getting drug interactions:', error);
      return null;
    }
  }

  /**
   * Get complete drug information by ID or name
   * @param {string} identifier - DrugBank ID or drug name
   * @returns {Promise<Object>} Complete drug data
   */
  async getDrugDetails(identifier) {
    await this.initialize();
    
    try {
      // Try by DrugBank ID first
      let drug = await this.db.get(
        `SELECT * FROM drugs WHERE drugbank_id = ? LIMIT 1`,
        [identifier]
      );

      // Try by name if not found
      if (!drug) {
        drug = await this.db.get(
          `SELECT * FROM drugs WHERE LOWER(name) = LOWER(?) LIMIT 1`,
          [identifier]
        );
      }

      if (!drug) {
        return null;
      }

      // Get all related data
      const [targets, interactions, categories, synonyms, pathways, foodInteractions, patents, externalIds] = await Promise.all([
        this.db.all(`SELECT * FROM targets WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT * FROM interactions WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT category FROM categories WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT synonym FROM synonyms WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT * FROM pathways WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT interaction FROM food_interactions WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT * FROM patents WHERE drugbank_id = ?`, [drug.drugbank_id]),
        this.db.all(`SELECT resource, identifier FROM external_identifiers WHERE drugbank_id = ?`, [drug.drugbank_id])
      ]);

      // Parse JSON fields
      if (drug.groups && typeof drug.groups === 'string') {
        drug.groups = JSON.parse(drug.groups);
      }

      return {
        ...drug,
        targets: targets.map(t => ({
          ...t,
          actions: t.actions ? JSON.parse(t.actions) : []
        })),
        drug_interactions: interactions,
        categories: categories.map(c => c.category),
        synonyms: synonyms.map(s => s.synonym),
        pathways: pathways,
        food_interactions: foodInteractions.map(f => f.interaction),
        patents: patents,
        external_identifiers: externalIds.reduce((acc, ei) => {
          acc[ei.resource] = ei.identifier;
          return acc;
        }, {})
      };
    } catch (error) {
      console.error('Error getting drug details:', error);
      return null;
    }
  }

  /**
   * Search drugs by category
   * @param {string} category - Drug category
   * @param {number} limit - Maximum results
   * @returns {Promise<Array>} Array of drug results
   */
  async searchByCategory(category, limit = 20) {
    await this.initialize();
    
    try {
      const results = await this.db.all(
        `SELECT DISTINCT d.* FROM drugs d 
         JOIN categories c ON d.drugbank_id = c.drugbank_id 
         WHERE LOWER(c.category) LIKE LOWER(?) LIMIT ?`,
        [`%${category}%`, limit]
      );

      return await this.enrichDrugResults(results);
    } catch (error) {
      console.error('Error searching by category:', error);
      return [];
    }
  }

  /**
   * Smart search - tries multiple search strategies
   * @param {string} query - Search query
   * @param {number} limit - Maximum results
   * @returns {Promise<Object>} Search results with metadata
   */
  async smartSearch(query, limit = 10) {
    await this.initialize();
    
    try {
      const results = {
        query: query,
        results: [],
        search_type: null
      };

      // Try drug name search first
      let drugs = await this.searchDrugsByName(query, limit);
      if (drugs.length > 0) {
        results.results = drugs;
        results.search_type = 'drug_name';
        return results;
      }

      // Try indication search
      drugs = await this.searchByIndication(query, limit);
      if (drugs.length > 0) {
        results.results = drugs;
        results.search_type = 'indication';
        return results;
      }

      // Try mechanism search
      drugs = await this.searchByMechanism(query, limit);
      if (drugs.length > 0) {
        results.results = drugs;
        results.search_type = 'mechanism';
        return results;
      }

      // Try target search
      drugs = await this.searchByTarget(query, limit);
      if (drugs.length > 0) {
        results.results = drugs;
        results.search_type = 'target';
        return results;
      }

      // Try category search
      drugs = await this.searchByCategory(query, limit);
      if (drugs.length > 0) {
        results.results = drugs;
        results.search_type = 'category';
        return results;
      }

      return results;
    } catch (error) {
      console.error('Error in smart search:', error);
      return { query, results: [], search_type: null, error: error.message };
    }
  }

  /**
   * Enrich drug results with basic related data
   * @private
   */
  async enrichDrugResults(drugs) {
    if (!drugs || drugs.length === 0) return [];

    try {
      const enriched = await Promise.all(
        drugs.map(async (drug) => {
          // Parse JSON fields
          if (drug.groups && typeof drug.groups === 'string') {
            drug.groups = JSON.parse(drug.groups);
          }

          // Get basic counts
          const [targetCount, interactionCount] = await Promise.all([
            this.db.get(`SELECT COUNT(*) as count FROM targets WHERE drugbank_id = ?`, [drug.drugbank_id]),
            this.db.get(`SELECT COUNT(*) as count FROM interactions WHERE drugbank_id = ?`, [drug.drugbank_id])
          ]);

          return {
            ...drug,
            target_count: targetCount?.count || 0,
            interaction_count: interactionCount?.count || 0
          };
        })
      );

      return enriched;
    } catch (error) {
      console.error('Error enriching drug results:', error);
      return drugs;
    }
  }

  /**
   * Detect if query is drug-related
   * @param {string} query - User query
   * @returns {boolean} True if query appears drug-related
   */
  isDrugRelatedQuery(query) {
    const drugKeywords = [
      'drug', 'medication', 'medicine', 'pharmaceutical', 'therapy', 'treatment',
      'indication', 'mechanism', 'target', 'inhibitor', 'agonist', 'antagonist',
      'adverse', 'side effect', 'interaction', 'pharmacology', 'dosage',
      'antibiotic', 'antiviral', 'anticancer', 'analgesic', 'antidepressant',
      'cardiovascular', 'diabetes', 'hypertension', 'cancer', 'disease',
      'repurpose', 'repurposing', 'off-label', 'clinical trial'
    ];

    const lowerQuery = query.toLowerCase();
    return drugKeywords.some(keyword => lowerQuery.includes(keyword));
  }

  /**
   * Close database connection
   */
  close() {
    this.db.close();
  }
}

module.exports = DrugBankSearch;
