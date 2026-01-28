/**
 * Test and Example Usage for Molecule Retriever
 */

const { 
  retrieveMolecule, 
  retrieveMultipleMolecules 
} = require('./retriever');

// Example 1: Retrieve by chemical name
async function example1() {
  console.log('\n========== EXAMPLE 1: Retrieve by Name ==========\n');
  
  const report = await retrieveMolecule('aspirin', {
    downloadImages: true,
    fetchSynonyms: true,
    saveReport: true
  });
  
  console.log('\nFetched Synonyms:', report.moleculeData.synonyms);
}

// Example 2: Retrieve by CID
async function example2() {
  console.log('\n========== EXAMPLE 2: Retrieve by CID ==========\n');
  
  const report = await retrieveMolecule('2244', {
    downloadImages: false,
    fetchSynonyms: false,
    saveReport: false
  });
  
  console.log('\nCanonical SMILES:', report.moleculeData.CanonicalSMILES);
  console.log('InChI:', report.moleculeData.InChI);
}

// Example 3: Retrieve by SMILES
async function example3() {
  console.log('\n========== EXAMPLE 3: Retrieve by SMILES ==========\n');
  
  // Ethanol: CCO
  const report = await retrieveMolecule('CCO', {
    downloadImages: true,
    fetchSynonyms: true,
    saveReport: false
  });
  
  console.log('\nMolecular Properties:');
  console.log('  H-Bond Donors:', report.moleculeData.HBondDonorCount);
  console.log('  H-Bond Acceptors:', report.moleculeData.HBondAcceptorCount);
  console.log('  Rotatable Bonds:', report.moleculeData.RotatableBondCount);
  console.log('  XLogP:', report.moleculeData.XLogP);
}

// Example 4: Retrieve by InChI Key
async function example4() {
  console.log('\n========== EXAMPLE 4: Retrieve by InChI Key ==========\n');
  
  // Aspirin InChI Key
  const report = await retrieveMolecule('BSYNRYMUTXBXSQ-UHFFFAOYSA-N', {
    downloadImages: false,
    fetchSynonyms: false,
    saveReport: false
  });
  
  console.log('\nMolecular Complexity:', report.moleculeData.Complexity);
  console.log('TPSA:', report.moleculeData.TPSA);
}

// Example 5: Batch retrieval
async function example5() {
  console.log('\n========== EXAMPLE 5: Batch Retrieval ==========\n');
  
  const molecules = [
    'aspirin',
    'ibuprofen',
    'paracetamol',
    'caffeine',
    'glucose'
  ];
  
  const results = await retrieveMultipleMolecules(molecules, {
    downloadImages: false,
    fetchSynonyms: false,
    saveReport: true
  });
  
  console.log('\n--- Batch Results Summary ---\n');
  results.forEach(result => {
    if (result.success) {
      console.log(`✓ ${result.query}: ${result.data.moleculeData.MolecularFormula} (CID: ${result.data.moleculeData.CID})`);
    } else {
      console.log(`✗ ${result.query}: ${result.error}`);
    }
  });
}

// Example 6: Integration with drug repurposing research
async function example6() {
  console.log('\n========== EXAMPLE 6: Drug Repurposing Integration ==========\n');
  
  // Common repurposing candidates
  const candidates = ['metformin', 'sildenafil', 'thalidomide'];
  
  for (const drug of candidates) {
    const report = await retrieveMolecule(drug, {
      downloadImages: false,
      fetchSynonyms: true,
      saveReport: false
    });
    
    console.log(`\n--- ${drug.toUpperCase()} ---`);
    console.log(`CID: ${report.moleculeData.CID}`);
    console.log(`Formula: ${report.moleculeData.MolecularFormula}`);
    console.log(`MW: ${report.moleculeData.MolecularWeight}`);
    console.log(`Common Names: ${report.moleculeData.synonyms?.slice(0, 3).join(', ')}`);
    console.log(`Drug-likeness Metrics:`);
    console.log(`  - H-Bond Donors: ${report.moleculeData.HBondDonorCount}`);
    console.log(`  - H-Bond Acceptors: ${report.moleculeData.HBondAcceptorCount}`);
    console.log(`  - Rotatable Bonds: ${report.moleculeData.RotatableBondCount}`);
    console.log(`  - XLogP: ${report.moleculeData.XLogP}`);
    console.log(`Image URLs:`);
    console.log(`  PNG: ${report.imageUrls.png}`);
    console.log(`  SVG: ${report.imageUrls.svg}`);
    
    // Simulate delay to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 250));
  }
}

// Example 7: Direct module usage in another application
async function example7() {
  console.log('\n========== EXAMPLE 7: API Integration ==========\n');
  
  const { MasterAgent, GlobalMemory } = require('./retriever');
  
  // Create custom workflow
  const memory = new GlobalMemory();
  const agent = new MasterAgent(memory);
  
  // Process query
  await agent.processQuery('acetaminophen');
  
  // Access specific components
  console.log('Resolved Identifier:', memory.resolvedIdentifier);
  console.log('Execution Log:', memory.executionLog.slice(-3)); // Last 3 logs
  
  // Download only PNG
  await agent.imageAgent.downloadImage('PNG', './custom_molecule.png');
  console.log('\nCustom image saved to ./custom_molecule.png');
}

// Run examples
async function runAllExamples() {
  try {
    // Run one example at a time (comment out others to test individually)
    
    // await example1(); // By name with downloads
    // await example2(); // By CID
    // await example3(); // By SMILES
    // await example4(); // By InChI Key
    // await example5(); // Batch retrieval
    await example6(); // Drug repurposing integration
    // await example7(); // Direct API usage
    
  } catch (error) {
    console.error('Example failed:', error.message);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  runAllExamples();
}

module.exports = {
  example1,
  example2,
  example3,
  example4,
  example5,
  example6,
  example7
};
