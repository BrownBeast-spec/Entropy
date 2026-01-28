# Molecule Structure Retriever - Multi-Agent System

A JavaScript-based multi-agent system that fetches molecule structures, metadata, and images from PubChem PUG REST API using intelligent identifier resolution.

## Architecture

**Master-Worker Pattern** with 4 agents:

### 1. **Master Agent**
- Orchestrates workflow
- Coordinates worker agents in parallel
- Generates comprehensive reports

### 2. **Resolver Agent**
- Auto-detects identifier type (name, CID, SMILES, InChI Key)
- Tries multiple resolution strategies
- Validates molecule existence

### 3. **Image Agent**
- Generates PNG and SVG URLs
- Handles SMILES special characters
- Downloads images to disk

### 4. **Metadata Agent**
- Fetches 25+ molecular properties
- Retrieves synonyms
- Provides drug-likeness metrics

## Features

✅ **Universal Input**: Accepts any molecule identifier  
✅ **Smart Resolution**: Auto-detects CID, name, SMILES, or InChI Key  
✅ **Parallel Processing**: Image and metadata fetched simultaneously  
✅ **Rate Limiting**: Respects PubChem's 5 requests/second limit  
✅ **Batch Mode**: Process multiple molecules efficiently  
✅ **Comprehensive Data**: 25+ properties per molecule  
✅ **Image Generation**: PNG and SVG formats  
✅ **Drug Discovery Ready**: H-bond donors/acceptors, XLogP, TPSA, etc.

## Installation

```bash
cd /home/beast/Documents/Hackathons/Entropy/multi-agent-sys
npm install axios
```

## Usage

### CLI Mode

```bash
# By chemical name
node retriever.js "aspirin"

# By CID
node retriever.js "2244"

# By SMILES
node retriever.js "CCO"

# With image download and synonyms
node retriever.js "glucose" --download --synonyms

# Save JSON report
node retriever.js "ibuprofen" --save-report
```

### As Module

```javascript
const { retrieveMolecule } = require('./retriever');

// Basic usage
const report = await retrieveMolecule('aspirin');

// With options
const report = await retrieveMolecule('metformin', {
  downloadImages: true,
  fetchSynonyms: true,
  saveReport: true,
  synonymLimit: 20
});

console.log(report.moleculeData.MolecularFormula);
console.log(report.imageUrls.png);
```

### Batch Retrieval

```javascript
const { retrieveMultipleMolecules } = require('./retriever');

const drugs = ['aspirin', 'ibuprofen', 'paracetamol'];
const results = await retrieveMultipleMolecules(drugs, {
  downloadImages: false,
  fetchSynonyms: true,
  saveReport: true
});
```

## API Reference

### `retrieveMolecule(query, options)`

Retrieves a single molecule.

**Parameters:**
- `query` (string): Molecule identifier (name, CID, SMILES, InChI Key)
- `options` (object):
  - `downloadImages` (boolean): Download PNG/SVG to disk
  - `fetchSynonyms` (boolean): Fetch alternate names
  - `saveReport` (boolean): Save JSON report
  - `synonymLimit` (number): Max synonyms to fetch (default: 10)

**Returns:** Promise<Report>

### `retrieveMultipleMolecules(queries, options)`

Batch retrieval with rate limiting.

**Parameters:**
- `queries` (string[]): Array of molecule identifiers
- `options` (object): Same as `retrieveMolecule`

**Returns:** Promise<Array<Result>>

## Report Structure

```javascript
{
  query: "aspirin",
  identifier: {
    type: "name",
    value: "aspirin",
    cid: 2244
  },
  moleculeData: {
    CID: 2244,
    MolecularFormula: "C9H8O4",
    MolecularWeight: 180.16,
    CanonicalSMILES: "CC(=O)OC1=CC=CC=C1C(=O)O",
    InChI: "InChI=1S/C9H8O4/c1-6(10)13-8-5-3-2-4-7(8)9(11)12/h2-5H,1H3,(H,11,12)",
    InChIKey: "BSYNRYMUTXBXSQ-UHFFFAOYSA-N",
    IUPACName: "2-acetyloxybenzoic acid",
    XLogP: 1.2,
    HBondDonorCount: 1,
    HBondAcceptorCount: 4,
    RotatableBondCount: 3,
    TPSA: 63.6,
    Complexity: 212,
    synonyms: ["Aspirin", "Acetylsalicylic acid", "ASA", ...]
  },
  imageUrls: {
    png: "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/2244/PNG",
    svg: "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/2244/SVG"
  },
  executionLog: [...],
  errors: [],
  timestamp: "2025-11-03T22:00:00.000Z"
}
```

## Molecular Properties Fetched

| Property | Description |
|----------|-------------|
| `MolecularFormula` | Chemical formula (e.g., C9H8O4) |
| `MolecularWeight` | Molecular weight in g/mol |
| `CanonicalSMILES` | Simplified molecular input line entry |
| `InChI` | International Chemical Identifier |
| `InChIKey` | Hashed InChI for lookups |
| `IUPACName` | Systematic chemical name |
| `XLogP` | Partition coefficient (lipophilicity) |
| `TPSA` | Topological polar surface area |
| `Complexity` | Molecular complexity score |
| `HBondDonorCount` | H-bond donors (Lipinski's rule) |
| `HBondAcceptorCount` | H-bond acceptors (Lipinski's rule) |
| `RotatableBondCount` | Flexibility indicator |
| `HeavyAtomCount` | Non-hydrogen atoms |
| `ExactMass` | Monoisotopic mass |
| ... and 10+ more |

## Drug Discovery Integration

The system provides **Lipinski's Rule of Five** metrics:

```javascript
const report = await retrieveMolecule('drug_name');

// Check drug-likeness
const drugLike = {
  MW: report.moleculeData.MolecularWeight <= 500,
  XLogP: report.moleculeData.XLogP <= 5,
  HBD: report.moleculeData.HBondDonorCount <= 5,
  HBA: report.moleculeData.HBondAcceptorCount <= 10
};

console.log('Passes Lipinski:', Object.values(drugLike).every(v => v));
```

## Examples

### Example 1: Drug Repurposing Research

```javascript
const { retrieveMolecule } = require('./retriever');

const candidates = ['metformin', 'sildenafil', 'thalidomide'];

for (const drug of candidates) {
  const report = await retrieveMolecule(drug, {
    downloadImages: true,
    fetchSynonyms: true
  });
  
  console.log(`${drug}:`);
  console.log(`  CID: ${report.moleculeData.CID}`);
  console.log(`  Formula: ${report.moleculeData.MolecularFormula}`);
  console.log(`  XLogP: ${report.moleculeData.XLogP}`);
  console.log(`  TPSA: ${report.moleculeData.TPSA}`);
  console.log(`  Common Names: ${report.moleculeData.synonyms.slice(0, 3)}`);
}
```

### Example 2: SMILES-based Virtual Screening

```javascript
const smilesLibrary = [
  'CCO',              // Ethanol
  'CC(=O)OC',         // Methyl acetate
  'c1ccccc1',         // Benzene
  'CC(C)CC(C)(C)C'    // Isooctane
];

const results = await retrieveMultipleMolecules(smilesLibrary, {
  downloadImages: false,
  fetchSynonyms: false,
  saveReport: true
});

// Filter by molecular weight
const filtered = results
  .filter(r => r.success)
  .filter(r => r.data.moleculeData.MolecularWeight < 200)
  .map(r => r.data.moleculeData.IUPACName);

console.log('Molecules < 200 Da:', filtered);
```

### Example 3: Clinical Trials Integration

Combine with the existing clinical trials system:

```javascript
// From clinical trial data
const investigationalDrugs = [
  'NCT12345678_drug',  // Extract from trials
  'pembrolizumab',
  'nivolumab'
];

// Fetch structures
for (const drug of investigationalDrugs) {
  try {
    const report = await retrieveMolecule(drug, {
      downloadImages: true,
      fetchSynonyms: true
    });
    
    // Save for report generation
    await saveMoleculeForTrial(drug, report);
  } catch (error) {
    console.log(`${drug} structure not available`);
  }
}
```

## Advanced Usage

### Custom Agent Workflow

```javascript
const { MasterAgent, GlobalMemory } = require('./retriever');

const memory = new GlobalMemory();
const master = new MasterAgent(memory);

// Process query
await master.processQuery('acetaminophen');

// Access individual agent results
console.log('Resolver:', memory.resolvedIdentifier);
console.log('Images:', memory.imageUrls);
console.log('Metadata:', memory.moleculeData);

// Download specific format
await master.imageAgent.downloadImage('SVG', './output.svg');

// Fetch more synonyms
await master.metadataAgent.fetchSynonyms(50);
```

## Rate Limiting

PubChem allows **5 requests/second**. The system automatically throttles:

```javascript
const { RateLimiter } = require('./retriever');

const limiter = new RateLimiter(5); // 5 req/sec

for (const molecule of largeBatch) {
  await limiter.throttle();
  await retrieveMolecule(molecule);
}
```

## Error Handling

```javascript
try {
  const report = await retrieveMolecule('invalid_molecule_xyz123');
} catch (error) {
  console.error('Failed:', error.message);
  // Output: "Could not resolve molecule identifier"
}

// Check report for partial failures
const report = await retrieveMolecule('aspirin');
if (report.errors.length > 0) {
  console.log('Warnings:', report.errors);
}
```

## Supported Identifier Types

| Type | Format | Example |
|------|--------|---------|
| **Name** | Chemical name | `"aspirin"`, `"acetaminophen"` |
| **CID** | PubChem Compound ID | `"2244"`, `"1983"` |
| **SMILES** | Simplified notation | `"CCO"`, `"CC(=O)OC1=CC=CC=C1C(=O)O"` |
| **InChI Key** | Hashed identifier | `"BSYNRYMUTXBXSQ-UHFFFAOYSA-N"` |

The Resolver Agent automatically detects the type.

## Integration with Entropy Research System

This retriever complements the existing multi-agent system:

```javascript
// In your clinical trials workflow
const { retrieveMolecule } = require('./multi-agent-sys/retriever');

async function enhanceTrialReport(trialData) {
  const drugs = extractDrugsFromTrials(trialData);
  
  const structures = await Promise.all(
    drugs.map(drug => retrieveMolecule(drug, {
      downloadImages: true,
      fetchSynonyms: true
    }))
  );
  
  // Add to report
  return {
    ...trialData,
    moleculeStructures: structures.map(s => ({
      name: s.query,
      cid: s.moleculeData.CID,
      image: s.imageUrls.png,
      properties: {
        formula: s.moleculeData.MolecularFormula,
        weight: s.moleculeData.MolecularWeight,
        xlogp: s.moleculeData.XLogP
      }
    }))
  };
}
```

## Testing

Run test suite:

```bash
node test-retriever.js
```

Test individual examples:

```javascript
const { example1, example6 } = require('./test-retriever');

await example1(); // By name
await example6(); // Drug repurposing
```

## Output Files

The system generates:

- `molecule_<CID>.png` - Structure image (PNG)
- `molecule_<CID>.svg` - Structure image (SVG)
- `molecule_report_<timestamp>.json` - Full JSON report
- `batch_report_<timestamp>.json` - Batch results

## Limitations

1. **PubChem Only**: Limited to molecules in PubChem database (except SMILES rendering)
2. **Rate Limits**: Max 5 requests/second
3. **No 3D Structures**: Only 2D depictions available
4. **Public Data**: No proprietary compound databases

## Future Enhancements

- [ ] ChEMBL integration for bioactivity data
- [ ] DrugBank integration for approved drugs
- [ ] 3D structure generation (PDB format)
- [ ] Similarity search
- [ ] Substructure matching
- [ ] Batch CID resolution optimization

## References

- **PubChem PUG REST**: https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest
- **PubChem**: https://pubchem.ncbi.nlm.nih.gov/
- **SMILES**: https://en.wikipedia.org/wiki/Simplified_molecular-input_line-entry_system
- **InChI**: https://en.wikipedia.org/wiki/International_Chemical_Identifier

## License

Part of the Entropy Hackathon Project - Drug Repurposing Research System

---

**Last Updated:** November 2025
