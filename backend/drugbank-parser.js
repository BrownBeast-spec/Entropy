const fs = require('fs');
const XmlStream = require('xml-stream');
const path = require('path');

/**
 * Parse DrugBank XML file and extract structured drug data
 */
class DrugBankParser {
  constructor(xmlFilePath) {
    this.xmlFilePath = xmlFilePath || path.join(__dirname, 'full_database.xml');
  }

  /**
   * Parse the full XML file using streaming approach with callback
   * @param {Function} onDrug - Callback function called for each parsed drug
   * @returns {Promise<Object>} Stats about parsing (drugCount, errorCount)
   */
  async parseXMLStream(onDrug) {
    return new Promise((resolve, reject) => {
      let drugCount = 0;
      let errorCount = 0;
      
      const stream = fs.createReadStream(this.xmlFilePath);
      const xml = new XmlStream(stream);
      
      // Preserve whitespace and attributes
      xml.preserve('drug', true);
      xml.collect('drugbank-id');
      xml.collect('group');
      xml.collect('synonym');
      xml.collect('category');
      xml.collect('target');
      xml.collect('drug-interaction');
      xml.collect('food-interaction');
      xml.collect('external-identifier');
      xml.collect('patent');
      xml.collect('pathway');
      xml.collect('property');
      xml.collect('action');
      
      xml.on('endElement: drug', async (drug) => {
        try {
          const drugData = this.extractDrugData(drug, drugCount);
          if (drugData && onDrug) {
            await onDrug(drugData);
          }
          drugCount++;
        } catch (error) {
          console.error(`\nError processing drug ${drugCount}:`, error.message);
          errorCount++;
        }
      });
      
      xml.on('end', () => {
        console.log(`\n✓ Parsing completed`);
        resolve({ drugCount, errorCount });
      });
      
      xml.on('error', (error) => {
        console.error('Error parsing DrugBank XML:', error.message);
        reject(error);
      });
    });
  }

  /**
   * Extract structured data from a drug node
   */
  extractDrugData(drug, index) {
    try {
      const drugId = this.safeExtract(drug, 'drugbank-id', 0);
      const name = this.safeExtract(drug, 'name');
      
      // Log progress every 500 drugs
      if (index % 500 === 0) {
        console.log(`Processing drug ${index}: ${name || drugId}`);
      }

      return {
        // Basic Information
        drugbank_id: drugId,
        name: name,
        description: this.safeExtract(drug, 'description'),
        cas_number: this.safeExtract(drug, 'cas-number'),
        unii: this.safeExtract(drug, 'unii'),
        state: this.safeExtract(drug, 'state'),
        
        // Classification
        groups: this.extractGroups(drug),
        drug_type: this.safeExtract(drug, 'type'),
        
        // Clinical Information
        indication: this.safeExtract(drug, 'indication'),
        pharmacodynamics: this.safeExtract(drug, 'pharmacodynamics'),
        mechanism_of_action: this.safeExtract(drug, 'mechanism-of-action'),
        toxicity: this.safeExtract(drug, 'toxicity'),
        
        // Pharmacokinetics
        absorption: this.safeExtract(drug, 'absorption'),
        half_life: this.safeExtract(drug, 'half-life'),
        protein_binding: this.safeExtract(drug, 'protein-binding'),
        route_of_elimination: this.safeExtract(drug, 'route-of-elimination'),
        volume_of_distribution: this.safeExtract(drug, 'volume-of-distribution'),
        clearance: this.safeExtract(drug, 'clearance'),
        
        // Chemical Properties
        molecular_formula: this.safeExtract(drug, 'calculated-properties.property', null, 'Molecular Formula'),
        molecular_weight: this.safeExtract(drug, 'calculated-properties.property', null, 'Molecular Weight'),
        smiles: this.safeExtract(drug, 'calculated-properties.property', null, 'SMILES'),
        inchi: this.safeExtract(drug, 'calculated-properties.property', null, 'InChI'),
        
        // Targets
        targets: this.extractTargets(drug),
        
        // Interactions
        drug_interactions: this.extractInteractions(drug),
        
        // Food Interactions
        food_interactions: this.extractFoodInteractions(drug),
        
        // Categories
        categories: this.extractCategories(drug),
        
        // Synonyms
        synonyms: this.extractSynonyms(drug),
        
        // External Identifiers
        external_identifiers: this.extractExternalIdentifiers(drug),
        
        // Patents
        patents: this.extractPatents(drug),
        
        // Pathways
        pathways: this.extractPathways(drug)
      };
    } catch (error) {
      console.error(`Error extracting drug data at index ${index}:`, error.message);
      return null;
    }
  }

  /**
   * Safely extract value from nested object (xml-stream format)
   */
  safeExtract(obj, path, index = null, propertyName = null) {
    try {
      const keys = path.split('.');
      let value = obj;
      
      for (const key of keys) {
        if (value && typeof value === 'object') {
          value = value[key];
        } else {
          return null;
        }
      }
      
      // Handle arrays
      if (Array.isArray(value)) {
        if (index !== null) {
          value = value[index];
        } else {
          value = value[0];
        }
      }
      
      // Handle property search by name
      if (propertyName && Array.isArray(obj['calculated-properties']?.property)) {
        const prop = obj['calculated-properties'].property.find(p => 
          p.kind === propertyName || p.type === propertyName
        );
        return prop?.value || null;
      }
      
      // Handle single drugbank-id (could be array or object)
      if (path === 'drugbank-id' && value) {
        if (Array.isArray(value)) {
          const primary = value.find(id => id.$ && id.$.primary === 'true');
          return primary?.$text || value[0]?.$text || value[0];
        }
        return value.$text || value;
      }
      
      // xml-stream stores text content in $text property
      if (value && typeof value === 'object' && '$text' in value) {
        return value.$text;
      }
      
      return value || null;
    } catch {
      return null;
    }
  }

  extractGroups(drug) {
    try {
      const groups = drug.groups?.group;
      if (!groups) return [];
      return Array.isArray(groups) ? groups : [groups];
    } catch {
      return [];
    }
  }

  extractTargets(drug) {
    try {
      const targets = drug.targets?.target;
      if (!targets) return [];
      
      const targetArray = Array.isArray(targets) ? targets : [targets];
      return targetArray.map(target => ({
        id: target.id || null,
        name: target.name || null,
        organism: target.organism || null,
        actions: this.extractActions(target),
        known_action: target['known-action'] || null,
        polypeptide: this.extractPolypeptide(target)
      })).filter(t => t.name);
    } catch {
      return [];
    }
  }

  extractActions(target) {
    try {
      const actions = target.actions?.action;
      if (!actions) return [];
      return Array.isArray(actions) ? actions : [actions];
    } catch {
      return [];
    }
  }

  extractPolypeptide(target) {
    try {
      const poly = target.polypeptide;
      if (!poly) return null;
      
      return {
        id: poly.id || null,
        name: poly.name || null,
        gene_name: poly['gene-name'] || null,
        organism: poly.organism || null
      };
    } catch {
      return null;
    }
  }

  extractInteractions(drug) {
    try {
      const interactions = drug['drug-interactions']?.['drug-interaction'];
      if (!interactions) return [];
      
      const interactionArray = Array.isArray(interactions) ? interactions : [interactions];
      return interactionArray.map(interaction => ({
        drugbank_id: interaction['drugbank-id'] || null,
        name: interaction.name || null,
        description: interaction.description || null
      })).filter(i => i.name);
    } catch {
      return [];
    }
  }

  extractFoodInteractions(drug) {
    try {
      const foodInteractions = drug['food-interactions']?.['food-interaction'];
      if (!foodInteractions) return [];
      return Array.isArray(foodInteractions) ? foodInteractions : [foodInteractions];
    } catch {
      return [];
    }
  }

  extractCategories(drug) {
    try {
      const categories = drug.categories?.category;
      if (!categories) return [];
      
      const categoryArray = Array.isArray(categories) ? categories : [categories];
      return categoryArray.map(cat => cat.category || cat).filter(Boolean);
    } catch {
      return [];
    }
  }

  extractSynonyms(drug) {
    try {
      const synonyms = drug.synonyms?.synonym;
      if (!synonyms) return [];
      
      const synonymArray = Array.isArray(synonyms) ? synonyms : [synonyms];
      return synonymArray.map(syn => syn._ || syn).filter(Boolean);
    } catch {
      return [];
    }
  }

  extractExternalIdentifiers(drug) {
    try {
      const identifiers = drug['external-identifiers']?.['external-identifier'];
      if (!identifiers) return {};
      
      const idArray = Array.isArray(identifiers) ? identifiers : [identifiers];
      const result = {};
      
      idArray.forEach(id => {
        const resource = id.resource;
        const identifier = id.identifier;
        if (resource && identifier) {
          result[resource] = identifier;
        }
      });
      
      return result;
    } catch {
      return {};
    }
  }

  extractPatents(drug) {
    try {
      const patents = drug.patents?.patent;
      if (!patents) return [];
      
      const patentArray = Array.isArray(patents) ? patents : [patents];
      return patentArray.map(patent => ({
        number: patent.number || null,
        country: patent.country || null,
        approved: patent.approved || null,
        expires: patent.expires || null
      })).filter(p => p.number);
    } catch {
      return [];
    }
  }

  extractPathways(drug) {
    try {
      const pathways = drug.pathways?.pathway;
      if (!pathways) return [];
      
      const pathwayArray = Array.isArray(pathways) ? pathways : [pathways];
      return pathwayArray.map(pathway => ({
        smpdb_id: pathway['smpdb-id'] || null,
        name: pathway.name || null,
        category: pathway.category || null
      })).filter(p => p.name);
    } catch {
      return [];
    }
  }
}

module.exports = DrugBankParser;
