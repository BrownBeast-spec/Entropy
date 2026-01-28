const sqlite3 = require('sqlite3').verbose();
const path = require('path');

/**
 * DrugBank SQLite Database Manager
 */
class DrugBankDatabase {
  constructor(dbPath) {
    this.dbPath = dbPath || path.join(__dirname, 'drugbank.db');
    this.db = null;
  }

  /**
   * Initialize database connection and create tables
   */
  async initialize() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to DrugBank database');
          this.createTables()
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  }

  /**
   * Create database tables
   */
  async createTables() {
    const tables = [
      // Main drugs table
      `CREATE TABLE IF NOT EXISTS drugs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drugbank_id TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        cas_number TEXT,
        unii TEXT,
        state TEXT,
        groups TEXT,
        drug_type TEXT,
        indication TEXT,
        pharmacodynamics TEXT,
        mechanism_of_action TEXT,
        toxicity TEXT,
        absorption TEXT,
        half_life TEXT,
        protein_binding TEXT,
        route_of_elimination TEXT,
        volume_of_distribution TEXT,
        clearance TEXT,
        molecular_formula TEXT,
        molecular_weight TEXT,
        smiles TEXT,
        inchi TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      // Drug targets table
      `CREATE TABLE IF NOT EXISTS targets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        target_id TEXT,
        name TEXT,
        organism TEXT,
        actions TEXT,
        known_action TEXT,
        gene_name TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // Drug interactions table
      `CREATE TABLE IF NOT EXISTS interactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        interaction_drugbank_id TEXT,
        interaction_name TEXT,
        description TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // Drug categories table
      `CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        category TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // Drug synonyms table
      `CREATE TABLE IF NOT EXISTS synonyms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        synonym TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // Drug pathways table
      `CREATE TABLE IF NOT EXISTS pathways (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        smpdb_id TEXT,
        name TEXT,
        category TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // Food interactions table
      `CREATE TABLE IF NOT EXISTS food_interactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        interaction TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // Patents table
      `CREATE TABLE IF NOT EXISTS patents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        number TEXT,
        country TEXT,
        approved TEXT,
        expires TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`,
      
      // External identifiers table
      `CREATE TABLE IF NOT EXISTS external_identifiers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        drug_id INTEGER NOT NULL,
        drugbank_id TEXT NOT NULL,
        resource TEXT,
        identifier TEXT,
        FOREIGN KEY (drug_id) REFERENCES drugs(id) ON DELETE CASCADE
      )`
    ];

    // Create indexes for faster searching
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_drugs_name ON drugs(name)',
      'CREATE INDEX IF NOT EXISTS idx_drugs_drugbank_id ON drugs(drugbank_id)',
      'CREATE INDEX IF NOT EXISTS idx_targets_name ON targets(name)',
      'CREATE INDEX IF NOT EXISTS idx_targets_drugbank_id ON targets(drugbank_id)',
      'CREATE INDEX IF NOT EXISTS idx_interactions_drugbank_id ON interactions(drugbank_id)',
      'CREATE INDEX IF NOT EXISTS idx_categories_category ON categories(category)',
      'CREATE INDEX IF NOT EXISTS idx_synonyms_synonym ON synonyms(synonym)',
      'CREATE INDEX IF NOT EXISTS idx_pathways_name ON pathways(name)',
      
      // Full-text search indexes
      'CREATE VIRTUAL TABLE IF NOT EXISTS drugs_fts USING fts5(drugbank_id, name, description, indication, mechanism_of_action)',
      'CREATE VIRTUAL TABLE IF NOT EXISTS targets_fts USING fts5(drugbank_id, name, organism)'
    ];

    try {
      for (const sql of tables) {
        await this.run(sql);
      }
      for (const sql of indexes) {
        await this.run(sql);
      }
      console.log('Database tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  /**
   * Insert a drug and all related data
   */
  async insertDrug(drugData) {
    if (!drugData || !drugData.drugbank_id || !drugData.name) {
      return;
    }

    try {
      // Insert main drug data
      const result = await this.run(
        `INSERT OR IGNORE INTO drugs (
          drugbank_id, name, description, cas_number, unii, state, groups, drug_type,
          indication, pharmacodynamics, mechanism_of_action, toxicity, absorption,
          half_life, protein_binding, route_of_elimination, volume_of_distribution,
          clearance, molecular_formula, molecular_weight, smiles, inchi
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          drugData.drugbank_id,
          drugData.name,
          drugData.description,
          drugData.cas_number,
          drugData.unii,
          drugData.state,
          JSON.stringify(drugData.groups || []),
          drugData.drug_type,
          drugData.indication,
          drugData.pharmacodynamics,
          drugData.mechanism_of_action,
          drugData.toxicity,
          drugData.absorption,
          drugData.half_life,
          drugData.protein_binding,
          drugData.route_of_elimination,
          drugData.volume_of_distribution,
          drugData.clearance,
          drugData.molecular_formula,
          drugData.molecular_weight,
          drugData.smiles,
          drugData.inchi
        ]
      );

      const drugId = result.lastID;
      if (!drugId) return; // Drug already exists

      // Insert FTS data
      await this.run(
        `INSERT INTO drugs_fts (drugbank_id, name, description, indication, mechanism_of_action) VALUES (?, ?, ?, ?, ?)`,
        [drugData.drugbank_id, drugData.name, drugData.description || '', drugData.indication || '', drugData.mechanism_of_action || '']
      );

      // Insert targets
      if (drugData.targets && drugData.targets.length > 0) {
        for (const target of drugData.targets) {
          await this.run(
            `INSERT INTO targets (drug_id, drugbank_id, target_id, name, organism, actions, known_action, gene_name) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [drugId, drugData.drugbank_id, target.id, target.name, target.organism, 
             JSON.stringify(target.actions || []), target.known_action, target.polypeptide?.gene_name]
          );
          
          // Insert into FTS
          if (target.name) {
            await this.run(
              `INSERT INTO targets_fts (drugbank_id, name, organism) VALUES (?, ?, ?)`,
              [drugData.drugbank_id, target.name, target.organism || '']
            );
          }
        }
      }

      // Insert drug interactions
      if (drugData.drug_interactions && drugData.drug_interactions.length > 0) {
        for (const interaction of drugData.drug_interactions) {
          await this.run(
            `INSERT INTO interactions (drug_id, drugbank_id, interaction_drugbank_id, interaction_name, description) 
             VALUES (?, ?, ?, ?, ?)`,
            [drugId, drugData.drugbank_id, interaction.drugbank_id, interaction.name, interaction.description]
          );
        }
      }

      // Insert categories
      if (drugData.categories && drugData.categories.length > 0) {
        for (const category of drugData.categories) {
          await this.run(
            `INSERT INTO categories (drug_id, drugbank_id, category) VALUES (?, ?, ?)`,
            [drugId, drugData.drugbank_id, category]
          );
        }
      }

      // Insert synonyms
      if (drugData.synonyms && drugData.synonyms.length > 0) {
        for (const synonym of drugData.synonyms) {
          await this.run(
            `INSERT INTO synonyms (drug_id, drugbank_id, synonym) VALUES (?, ?, ?)`,
            [drugId, drugData.drugbank_id, synonym]
          );
        }
      }

      // Insert pathways
      if (drugData.pathways && drugData.pathways.length > 0) {
        for (const pathway of drugData.pathways) {
          await this.run(
            `INSERT INTO pathways (drug_id, drugbank_id, smpdb_id, name, category) VALUES (?, ?, ?, ?, ?)`,
            [drugId, drugData.drugbank_id, pathway.smpdb_id, pathway.name, pathway.category]
          );
        }
      }

      // Insert food interactions
      if (drugData.food_interactions && drugData.food_interactions.length > 0) {
        for (const interaction of drugData.food_interactions) {
          await this.run(
            `INSERT INTO food_interactions (drug_id, drugbank_id, interaction) VALUES (?, ?, ?)`,
            [drugId, drugData.drugbank_id, interaction]
          );
        }
      }

      // Insert patents
      if (drugData.patents && drugData.patents.length > 0) {
        for (const patent of drugData.patents) {
          await this.run(
            `INSERT INTO patents (drug_id, drugbank_id, number, country, approved, expires) VALUES (?, ?, ?, ?, ?, ?)`,
            [drugId, drugData.drugbank_id, patent.number, patent.country, patent.approved, patent.expires]
          );
        }
      }

      // Insert external identifiers
      if (drugData.external_identifiers) {
        for (const [resource, identifier] of Object.entries(drugData.external_identifiers)) {
          await this.run(
            `INSERT INTO external_identifiers (drug_id, drugbank_id, resource, identifier) VALUES (?, ?, ?, ?)`,
            [drugId, drugData.drugbank_id, resource, identifier]
          );
        }
      }

    } catch (error) {
      console.error(`Error inserting drug ${drugData.drugbank_id}:`, error.message);
    }
  }

  /**
   * Helper function to run SQL queries
   */
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  /**
   * Helper function to run SELECT queries
   */
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * Helper function to get single row
   */
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  /**
   * Get drug count
   */
  async getDrugCount() {
    const result = await this.get('SELECT COUNT(*) as count FROM drugs');
    return result?.count || 0;
  }

  /**
   * Check if database is initialized
   */
  async isInitialized() {
    try {
      const count = await this.getDrugCount();
      return count > 0;
    } catch {
      return false;
    }
  }

  /**
   * Close database connection
   */
  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error('Error closing database:', err);
        } else {
          console.log('Database connection closed');
        }
      });
    }
  }
}

module.exports = DrugBankDatabase;
