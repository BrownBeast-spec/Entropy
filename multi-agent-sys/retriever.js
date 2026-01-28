/**
 * Multi-Agent Molecule Structure Retriever
 * Fetches molecule structures and metadata from PubChem PUG REST API
 */

const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

// Global Memory for Agent Communication
class GlobalMemory {
  constructor() {
    this.userQuery = '';
    this.resolvedIdentifier = null;
    this.moleculeData = {};
    this.imageUrls = {};
    this.executionLog = [];
    this.errors = [];
    this.timestamp = new Date().toISOString();
  }

  log(message) {
    const timestamp = new Date().toLocaleTimeString();
    this.executionLog.push(`[${timestamp}] ${message}`);
    console.log(`[${timestamp}] ${message}`);
  }

  addError(error) {
    const timestamp = new Date().toLocaleTimeString();
    this.errors.push(`[${timestamp}] ${error}`);
    console.error(`[${timestamp}] ERROR: ${error}`);
  }
}

// Master Agent - Orchestrates the workflow
class MasterAgent {
  constructor(memory) {
    this.memory = memory;
    this.name = 'Master Agent';
    this.resolverAgent = new ResolverAgent(memory);
    this.imageAgent = new ImageAgent(memory);
    this.metadataAgent = new MetadataAgent(memory);
  }

  async processQuery(query) {
    this.memory.log(`${this.name}: Processing query - "${query}"`);
    this.memory.userQuery = query;

    try {
      // Step 1: Resolve identifier (name/CID/SMILES/InChI)
      this.memory.log(`${this.name}: Delegating to Resolver Agent`);
      await this.resolverAgent.resolve(query);

      if (!this.memory.resolvedIdentifier) {
        throw new Error('Failed to resolve molecule identifier');
      }

      // Step 2: Parallel execution of Image and Metadata agents
      this.memory.log(`${this.name}: Launching parallel agents`);
      const [imageResult, metadataResult] = await Promise.all([
        this.imageAgent.fetchImages(),
        this.metadataAgent.fetchMetadata()
      ]);

      // Step 3: Generate report
      const report = this.generateReport();
      this.memory.log(`${this.name}: Report generated successfully`);

      return report;

    } catch (error) {
      this.memory.addError(`${this.name}: ${error.message}`);
      throw error;
    }
  }

  generateReport() {
    const report = {
      query: this.memory.userQuery,
      identifier: this.memory.resolvedIdentifier,
      moleculeData: this.memory.moleculeData,
      imageUrls: this.memory.imageUrls,
      executionLog: this.memory.executionLog,
      errors: this.memory.errors,
      timestamp: this.memory.timestamp
    };

    return report;
  }
}

// Resolver Agent - Resolves molecule identifiers
class ResolverAgent {
  constructor(memory) {
    this.memory = memory;
    this.name = 'Resolver Agent';
    this.baseUrl = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
  }

  async resolve(query) {
    this.memory.log(`${this.name}: Resolving molecule identifier`);

    // Try different resolution strategies
    const strategies = [
      () => this.tryAsCID(query),
      () => this.tryAsName(query),
      () => this.tryAsSMILES(query),
      () => this.tryAsInChIKey(query)
    ];

    for (const strategy of strategies) {
      try {
        const result = await strategy();
        if (result) {
          this.memory.resolvedIdentifier = result;
          this.memory.log(`${this.name}: Resolved as ${result.type} - ${result.value}`);
          return result;
        }
      } catch (error) {
        // Continue to next strategy
        continue;
      }
    }

    throw new Error('Could not resolve molecule identifier');
  }

  async tryAsCID(query) {
    // Check if query is a number (CID)
    const cid = parseInt(query.trim());
    if (!isNaN(cid) && cid > 0) {
      // Verify CID exists
      try {
        const url = `${this.baseUrl}/compound/cid/${cid}/property/MolecularFormula/JSON`;
        await axios.get(url, { timeout: 10000 });
        return { type: 'CID', value: cid };
      } catch {
        return null;
      }
    }
    return null;
  }

  async tryAsName(query) {
    // Try as chemical name
    try {
      const url = `${this.baseUrl}/compound/name/${encodeURIComponent(query)}/cids/JSON`;
      const response = await axios.get(url, { timeout: 10000 });
      const cid = response.data.IdentifierList.CID[0];
      return { type: 'name', value: query, cid: cid };
    } catch {
      return null;
    }
  }

  async tryAsSMILES(query) {
    // Check if query looks like SMILES (contains valid SMILES characters)
    const smilesPattern = /^[A-Za-z0-9@+\-\[\]\(\)=#$\/\\\.]+$/;
    if (smilesPattern.test(query.trim())) {
      try {
        const url = `${this.baseUrl}/compound/smiles/cids/JSON`;
        const response = await axios.post(url, 
          `smiles=${encodeURIComponent(query)}`,
          { 
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 10000 
          }
        );
        const cid = response.data.IdentifierList.CID[0];
        return { type: 'SMILES', value: query, cid: cid };
      } catch {
        return null;
      }
    }
    return null;
  }

  async tryAsInChIKey(query) {
    // Check if query looks like InChIKey (format: XXXXXXXXXXXXXX-XXXXXXXXXX-X)
    const inchiKeyPattern = /^[A-Z]{14}-[A-Z]{10}-[A-Z]$/;
    if (inchiKeyPattern.test(query.trim())) {
      try {
        const url = `${this.baseUrl}/compound/inchikey/${query}/cids/JSON`;
        const response = await axios.get(url, { timeout: 10000 });
        const cid = response.data.IdentifierList.CID[0];
        return { type: 'InChIKey', value: query, cid: cid };
      } catch {
        return null;
      }
    }
    return null;
  }
}

// Image Agent - Fetches molecule images
class ImageAgent {
  constructor(memory) {
    this.memory = memory;
    this.name = 'Image Agent';
    this.baseUrl = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
  }

  async fetchImages() {
    this.memory.log(`${this.name}: Fetching molecule images`);

    const identifier = this.memory.resolvedIdentifier;
    const imageUrls = {};

    try {
      // Generate URLs for both PNG and SVG
      const formats = ['PNG', 'SVG'];
      
      for (const format of formats) {
        let url;
        
        if (identifier.type === 'SMILES') {
          // Handle SMILES with special characters
          const hasSpecialChars = /[\/\\()[\]]/.test(identifier.value);
          if (hasSpecialChars) {
            url = `${this.baseUrl}/compound/smiles/${format}?smiles=${encodeURIComponent(identifier.value)}`;
          } else {
            url = `${this.baseUrl}/compound/smiles/${identifier.value}/${format}`;
          }
        } else if (identifier.type === 'CID' || identifier.cid) {
          const cid = identifier.cid || identifier.value;
          url = `${this.baseUrl}/compound/cid/${cid}/${format}`;
        } else if (identifier.type === 'name') {
          url = `${this.baseUrl}/compound/name/${encodeURIComponent(identifier.value)}/${format}`;
        } else if (identifier.type === 'InChIKey') {
          url = `${this.baseUrl}/compound/inchikey/${identifier.value}/${format}`;
        }

        imageUrls[format.toLowerCase()] = url;
        this.memory.log(`${this.name}: Generated ${format} URL`);
      }

      this.memory.imageUrls = imageUrls;
      return imageUrls;

    } catch (error) {
      this.memory.addError(`${this.name}: ${error.message}`);
      throw error;
    }
  }

  async downloadImage(format = 'PNG', outputPath = null) {
    this.memory.log(`${this.name}: Downloading ${format} image`);

    try {
      const url = this.memory.imageUrls[format.toLowerCase()];
      if (!url) {
        throw new Error(`No URL available for format: ${format}`);
      }

      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 15000
      });

      if (!outputPath) {
        const identifier = this.memory.resolvedIdentifier;
        const filename = `molecule_${identifier.cid || identifier.value}.${format.toLowerCase()}`;
        outputPath = path.join(__dirname, filename);
      }

      await fs.writeFile(outputPath, response.data);
      this.memory.log(`${this.name}: Image saved to ${outputPath}`);

      return outputPath;

    } catch (error) {
      this.memory.addError(`${this.name}: Failed to download image - ${error.message}`);
      throw error;
    }
  }
}

// Metadata Agent - Fetches molecule properties and metadata
class MetadataAgent {
  constructor(memory) {
    this.memory = memory;
    this.name = 'Metadata Agent';
    this.baseUrl = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
  }

  async fetchMetadata() {
    this.memory.log(`${this.name}: Fetching molecule metadata`);

    const identifier = this.memory.resolvedIdentifier;
    const cid = identifier.cid || identifier.value;

    try {
      // Fetch comprehensive properties
      const properties = [
        'MolecularFormula',
        'MolecularWeight',
        'CanonicalSMILES',
        'IsomericSMILES',
        'InChI',
        'InChIKey',
        'IUPACName',
        'Title',
        'XLogP',
        'ExactMass',
        'MonoisotopicMass',
        'TPSA',
        'Complexity',
        'Charge',
        'HBondDonorCount',
        'HBondAcceptorCount',
        'RotatableBondCount',
        'HeavyAtomCount',
        'IsotopeAtomCount',
        'AtomStereoCount',
        'DefinedAtomStereoCount',
        'UndefinedAtomStereoCount',
        'BondStereoCount',
        'DefinedBondStereoCount',
        'UndefinedBondStereoCount',
        'CovalentUnitCount'
      ];

      const propertyString = properties.join(',');
      const url = `${this.baseUrl}/compound/cid/${cid}/property/${propertyString}/JSON`;

      const response = await axios.get(url, { timeout: 15000 });
      const data = response.data.PropertyTable.Properties[0];

      this.memory.moleculeData = {
        cid: cid,
        ...data
      };

      this.memory.log(`${this.name}: Fetched ${Object.keys(data).length} properties`);
      return this.memory.moleculeData;

    } catch (error) {
      this.memory.addError(`${this.name}: ${error.message}`);
      throw error;
    }
  }

  async fetchSynonyms(limit = 10) {
    this.memory.log(`${this.name}: Fetching synonyms`);

    const identifier = this.memory.resolvedIdentifier;
    const cid = identifier.cid || identifier.value;

    try {
      const url = `${this.baseUrl}/compound/cid/${cid}/synonyms/JSON`;
      const response = await axios.get(url, { timeout: 10000 });
      
      const synonyms = response.data.InformationList.Information[0].Synonym.slice(0, limit);
      this.memory.moleculeData.synonyms = synonyms;
      
      this.memory.log(`${this.name}: Fetched ${synonyms.length} synonyms`);
      return synonyms;

    } catch (error) {
      this.memory.addError(`${this.name}: Failed to fetch synonyms - ${error.message}`);
      return [];
    }
  }
}

// Main execution function
async function retrieveMolecule(query, options = {}) {
  const memory = new GlobalMemory();
  const master = new MasterAgent(memory);

  try {
    console.log('\n=== Molecule Structure Retrieval System ===\n');
    
    const report = await master.processQuery(query);

    // Optional: Download images
    if (options.downloadImages) {
      console.log('\n--- Downloading Images ---\n');
      await master.imageAgent.downloadImage('PNG');
      await master.imageAgent.downloadImage('SVG');
    }

    // Optional: Fetch synonyms
    if (options.fetchSynonyms) {
      console.log('\n--- Fetching Synonyms ---\n');
      await master.metadataAgent.fetchSynonyms(options.synonymLimit || 10);
    }

    // Save report to JSON
    if (options.saveReport) {
      const reportPath = path.join(__dirname, `molecule_report_${Date.now()}.json`);
      await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
      console.log(`\nReport saved to: ${reportPath}`);
    }

    // Display summary
    console.log('\n=== Retrieval Summary ===\n');
    console.log(`Query: ${report.query}`);
    console.log(`Identifier Type: ${report.identifier.type}`);
    console.log(`CID: ${report.moleculeData.CID}`);
    console.log(`Molecular Formula: ${report.moleculeData.MolecularFormula}`);
    console.log(`Molecular Weight: ${report.moleculeData.MolecularWeight}`);
    console.log(`IUPAC Name: ${report.moleculeData.IUPACName || 'N/A'}`);
    console.log(`\nImage URLs:`);
    console.log(`  PNG: ${report.imageUrls.png}`);
    console.log(`  SVG: ${report.imageUrls.svg}`);
    
    if (report.errors.length > 0) {
      console.log(`\nErrors: ${report.errors.length}`);
    }

    return report;

  } catch (error) {
    console.error(`\nFATAL ERROR: ${error.message}`);
    throw error;
  }
}

// Rate limiter for batch operations (PubChem allows max 5 requests/second)
class RateLimiter {
  constructor(requestsPerSecond = 5) {
    this.requestsPerSecond = requestsPerSecond;
    this.interval = 1000 / requestsPerSecond;
    this.lastRequestTime = 0;
  }

  async throttle() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.interval) {
      const waitTime = this.interval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }
}

// Batch retrieval function
async function retrieveMultipleMolecules(queries, options = {}) {
  const limiter = new RateLimiter(5); // 5 requests per second
  const results = [];

  console.log(`\n=== Batch Retrieval: ${queries.length} molecules ===\n`);

  for (const query of queries) {
    await limiter.throttle();
    
    try {
      const result = await retrieveMolecule(query, { ...options, saveReport: false });
      results.push({ success: true, query, data: result });
    } catch (error) {
      results.push({ success: false, query, error: error.message });
    }
  }

  // Save batch report
  if (options.saveReport) {
    const batchReportPath = path.join(__dirname, `batch_report_${Date.now()}.json`);
    await fs.writeFile(batchReportPath, JSON.stringify(results, null, 2));
    console.log(`\nBatch report saved to: ${batchReportPath}`);
  }

  return results;
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
Usage:
  node retriever.js <molecule_identifier> [options]

Examples:
  node retriever.js "aspirin"
  node retriever.js "2244"
  node retriever.js "CCO" --download
  node retriever.js "glucose" --download --synonyms

Options:
  --download       Download PNG and SVG images
  --synonyms       Fetch molecule synonyms
  --save-report    Save JSON report to file
    `);
    process.exit(0);
  }

  const query = args[0];
  const options = {
    downloadImages: args.includes('--download'),
    fetchSynonyms: args.includes('--synonyms'),
    saveReport: args.includes('--save-report'),
    synonymLimit: 10
  };

  retrieveMolecule(query, options).catch(error => {
    console.error('Failed to retrieve molecule:', error.message);
    process.exit(1);
  });
}

// Export for use as module
module.exports = {
  retrieveMolecule,
  retrieveMultipleMolecules,
  MasterAgent,
  ResolverAgent,
  ImageAgent,
  MetadataAgent,
  GlobalMemory,
  RateLimiter
};
