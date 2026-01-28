const { compiledGraph } = require('./langgraph-workflow.js');

// Test data for ChEMBL agent
const testState = {
  query: "What are the mechanisms of action for aspirin and ibuprofen?",
  analysis: {
    drugNames: ["aspirin", "ibuprofen"],
    originalMentions: ["aspirin", "ibuprofen"],
    multipleDrugs: true,
    extractionSource: "perplexity-only",
    needsChEMBL: true
  },
  executionLog: []
};

async function testChEMBLWorkflow() {
  console.log('Testing ChEMBL agent via compiled graph...');

  try {
    // Run the full workflow up to the chembl node
    const result = await compiledGraph.invoke(testState);
    console.log('Workflow completed. ChEMBL Result:');
    console.log(JSON.stringify(result.chemblResult, null, 2));
  } catch (error) {
    console.error('Workflow Test Failed:', error.message);
  }
}

testChEMBLWorkflow();