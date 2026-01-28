/**
 * LangGraph.js Multi-Agent Workflow
 * Refactored from custom JavaScript agents to LangGraph.js state graph
 */

const { StateGraph, END } = require('@langchain/langgraph');
const axios = require('axios');
const DrugBankSearch = require('./drugbank-search');

const { z } = require('zod');

// State schema definition using Zod
const stateSchema = z.object({
  query: z.string().nullable(),
  analysis: z.object({}).passthrough(),
  perplexityResult: z.any().nullable(),
  drugbankResult: z.any().nullable(),
  pubchemResult: z.any().nullable(),
  chemblResult: z.any().nullable(),
  openfdaResult: z.any().nullable(),
  // witsResult: z.any().nullable(), // COMMENTED OUT: WITS API issues
  aggregated: z.any().nullable(),
  pdfResult: z.any().nullable(),
  metadata: z.object({}).passthrough(),
  executionLog: z.array(z.object({
    timestamp: z.string(),
    agent: z.string(),
    level: z.string(),
    message: z.string()
  }))
});

// Helper function to create log entries (doesn't modify state)
function createLogEntry(agent, message, level = 'INFO') {
  return {
    timestamp: new Date().toISOString(),
    agent: agent,
    level: level,
    message: message
  };
}

// Helper function to log events (safe for parallel execution)
function log(state, agent, message, level = 'INFO') {
  const logEntry = createLogEntry(agent, message, level);

  console.log(`[${agent}] ${message}`);
  return state;
}

// Helper function to add logs to state (only call in sequential nodes)
function addLogsToState(state, logs) {
  state.executionLog = state.executionLog || [];
  state.executionLog.push(...logs);
  return state;
}

// Node: Start - Initialize state
async function startNode(state) {
  console.log('[START] Initializing workflow state');
  return {
    ...state,
    executionLog: [],
    metadata: {
      startTime: Date.now(),
      ...state.metadata
    }
  };
}

// Helper functions for drug name validation and normalization
function validateDrugNames(names) {
  if (!Array.isArray(names)) return [];
  return names
    .map(n => (typeof n === 'string' ? n.trim().toLowerCase() : ''))
    .filter(Boolean);
}

function normalizeDrugName(name) {
  const n = name.toLowerCase();

  // simple brand → generic mapping; expand as needed
  const brandMap = {
    crocin: 'paracetamol',
    disprin: 'aspirin',
    brufen: 'ibuprofen',
    augmentin: 'amoxicillin + clavulanate'
  };

  if (brandMap[n]) return brandMap[n];

  // basic salt stripping
  return n
    .replace(/\s+tablet.*/i, '')
    .replace(/\s+(hydrochloride|sodium|potassium|phosphate|sulfate).*/i, '')
    .trim();
}

// More robust JSON extractor
function safeParseJsonFromContent(rawContent) {
  if (!rawContent) return null;

  let text = rawContent;

  // Handle Perplexity possibly returning parts array
  if (Array.isArray(text)) {
    text = text
      .map(part => {
        if (typeof part === 'string') return part;
        if (typeof part.text === 'string') return part.text;
        if (typeof part.content === 'string') return part.content;
        return '';
      })
      .join('\n');
  }

  // Strip ```json ... ``` or ``` ... ``` blocks if present
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (codeBlockMatch) {
    text = codeBlockMatch[1];
  }

  // Try to slice between first { and last }
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first !== -1 && last !== -1 && last > first) {
    const candidate = text.slice(first, last + 1);
    return JSON.parse(candidate);
  }

  // Fallback: maybe it actually is plain JSON
  return JSON.parse(text.trim());
}

// Node: Drug Name Extraction
async function drugNameExtractionNode(state) {
  const query = state.query;
  if (!query) {
    return {
      analysis: {
        drugNames: [],
        originalMentions: [],
        multipleDrugs: false,
        extractionSource: 'none'
      }
    };
  }

  console.log('[DRUG_EXTRACTION] Extracting drug names from query using Perplexity');

  const systemPrompt = `
You are a biomedical drug entity extraction engine used in a clinical research system.

Your ONLY task is to extract pharmaceutical DRUG NAMES from the user query.

STRICT RULES (NO EXCEPTIONS):

1. Return ONLY real pharmaceutical DRUG NAMES.
2. Prefer GENERIC NAMES over brand names.
3. If a BRAND name is used, you MUST map it to the correct GENERIC drug.
   Examples:
   - Crocin → acetaminophen
   - Disprin → aspirin
   - Brufen → ibuprofen
   - Augmentin → amoxicillin clavulanate
4. Normalize SALTS and FORMS to the parent drug:
   - amlodipine besylate → amlodipine
   - metoprolol succinate → metoprolol
5. Normalize COMBINATION drugs into a single canonical form:
   - amoxicillin + clavulanate
   - amoxicillin-clavulanate
   - Augmentin  
   → MUST become exactly: "amoxicillin clavulanate"
6. If both "paracetamol" and "acetaminophen" appear, return ONLY:
   - "acetaminophen"
7. Extract ALL drugs if MULTIPLE are present.
8. ABSOLUTELY DO NOT return:
   - diseases
   - symptoms
   - proteins
   - genes
   - chemicals that are not drugs
   - verbs or intent words like: compare, explain, analyze, summarize, treat, cause
9. DO NOT infer drugs that are not explicitly mentioned.
10. If no valid drugs are found, return an EMPTY result.

OUTPUT FORMAT (STRICT JSON ONLY):
No explanations. No text. No markdown.

{
  "drugNames": ["aspirin"],
  "originalMentions": ["Disprin"],
  "multipleDrugs": false
}

If no drugs are found, return:

{
  "drugNames": [],
  "originalMentions": [],
  "multipleDrugs": false
}
`;

  let llmDrugNames = [];
  let parsed = null;

  try {
    const response = await axios.post(
      'https://api.perplexity.ai/chat/completions',
      {
        model: 'sonar',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: query }
        ],
        temperature: 0.0,
        max_tokens: 200
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const rawContent = response.data?.choices?.[0]?.message?.content;
    console.log('[DRUG_EXTRACTION] Raw LLM content:', rawContent);

    try {
      parsed = safeParseJsonFromContent(rawContent);
      llmDrugNames = Array.isArray(parsed?.drugNames) ? parsed.drugNames : [];
    } catch (jsonErr) {
      console.log('[DRUG_EXTRACTION] JSON parse failed, ignoring LLM output:', jsonErr.message);
      llmDrugNames = [];
    }
  } catch (err) {
    console.log('[DRUG_EXTRACTION] Perplexity call failed, using pure fallback:', err.message);
    llmDrugNames = [];
  }

  // Always also run local extraction on the original query as fallback
  const basicDrugNames = extractDrugNames(query);

  // Only use LLM drug names if available, otherwise use basic extraction as fallback
  let finalDrugNames = [];
  if (llmDrugNames.length > 0) {
    // Trust LLM results - pass them directly without validation/normalization
    finalDrugNames = llmDrugNames;
  } else {
    // Fallback to basic extraction if LLM failed
    finalDrugNames = validateDrugNames(basicDrugNames);
    finalDrugNames = [...new Set(finalDrugNames.map(normalizeDrugName))];
  }

  console.log('[DRUG_EXTRACTION] Final extracted drug names:', finalDrugNames);

  return {
    analysis: {
      drugNames: finalDrugNames,
      originalMentions: parsed?.originalMentions || [],
      multipleDrugs: parsed?.multipleDrugs || finalDrugNames.length > 1,
      extractionSource: llmDrugNames.length > 0 ? 'perplexity-only' : 'fallback-basic'
    }
  };
}

// Node: Query Analysis
async function queryAnalysisNode(state) {
  console.log('[ANALYSIS] Analyzing query:', state.query);

  const drugNames = state.analysis?.drugNames || extractDrugNames(state.query);
  const analysis = analyzeQuery(state.query, drugNames);
  console.log('[ANALYSIS] Query analysis:', JSON.stringify(analysis));

  return {
    ...state,
    analysis: {
      ...state.analysis,
      ...analysis
    }
  };
}

// Helper: Analyze query (extracted from master-agent)
function analyzeQuery(query, drugNames) {
  const analysis = {
    needsPerplexity: true, // Always need web research
    needsDrugBank: isDrugRelated(query),
    needsPubChem: needsPubChemData(query),
    needsChEMBL: needsChEMBLData(query),
    needsOpenFDA: needsRegulatoryInfo(query),
    // needsWITS: needsTradeMarketData(query), // COMMENTED OUT: WITS API issues
    needsPDF: true, // Always generate PDF
    drugNames: drugNames,
    complexity: classifyQuery(query)
  };

  return analysis;
}

// Helper functions (extracted from agents)
function isDrugRelated(query) {
  const drugKeywords = [
    'drug', 'medication', 'pharmaceutical', 'treatment', 'therapy',
    'medicine', 'pill', 'tablet', 'capsule', 'injection', 'dosage',
    'prescription', 'over-the-counter', 'otc', 'side effect', 'adverse',
    'interaction', 'contraindication', 'indication', 'mechanism', 'pharmacology'
  ];

  const lowerQuery = query.toLowerCase();
  return drugKeywords.some(keyword => lowerQuery.includes(keyword)) ||
         extractDrugNames(query).length > 0;
}

function extractDrugNames(text) {
  // Simple drug name detection - look for common drug names
  const commonDrugs = [
    'aspirin', 'ibuprofen', 'acetaminophen', 'paracetamol', 'naproxen',
    'diclofenac', 'celecoxib', 'meloxicam', 'indomethacin', 'ketoprofen',
    'piroxicam', 'tenoxicam', 'etoricoxib', 'rofecoxib', 'valdecoxib',
    'lumiracoxib', 'etodolac', 'nabumetone', 'oxaprozin', 'tolmetin',
    'ketorolac', 'flurbiprofen', 'fenoprofen', 'suprofen', 'dexketoprofen',
    'dexibuprofen', 'amoxicillin', 'azithromycin', 'clarithromycin',
    'erythromycin', 'penicillin', 'cephalexin', 'ciprofloxacin', 'levofloxacin',
    'moxifloxacin', 'norfloxacin', 'ofloxacin', 'tetracycline', 'doxycycline',
    'minocycline', 'ampicillin', 'cloxacillin', 'dicloxacillin', 'flucloxacillin',
    'methicillin', 'nafcillin', 'oxacillin', 'piperacillin', 'ticarcillin',
    'aztreonam', 'cefazolin', 'cefepime', 'cefotaxime', 'cefoxitin',
    'ceftazidime', 'ceftriaxone', 'cefuroxime', 'clindamycin', 'gentamicin',
    'imipenem', 'linezolid', 'meropenem', 'metronidazole', 'tobramycin',
    'trimethoprim', 'vancomycin', 'acyclovir', 'amantadine', 'famciclovir',
    'oseltamivir', 'rimantadine', 'valacyclovir', 'zanamivir', 'abacavir',
    'didanosine', 'emtricitabine', 'lamivudine', 'stavudine', 'tenofovir',
    'zidovudine', 'efavirenz', 'nevirapine', 'atazanavir', 'darunavir',
    'fosamprenavir', 'indinavir', 'lopinavir', 'nelfinavir', 'ritonavir',
    'saquinavir', 'tipranavir', 'amprenavir', 'delavirdine'
  ];

  const lowerText = text.toLowerCase();
  const found = commonDrugs.filter(drug => lowerText.includes(drug));

  // Also try to match capitalized words that might be drug names (but avoid common words)
  const capitalizedPattern = /\b[A-Z][a-z]+\b/g;
  const capitalizedMatches = text.match(capitalizedPattern) || [];
  const filteredCapitalized = capitalizedMatches.filter(word =>
    word.length > 3 && !['What', 'How', 'Why', 'When', 'Where', 'Who'].includes(word)
  );

  return [...new Set([...found, ...filteredCapitalized.map(name => name.toLowerCase())])];
}

function needsPubChemData(query) {
  const keywords = [
    'structure', 'molecular', 'chemical', 'formula', 'compound',
    'smiles', 'inchi', 'properties', '2d', '3d', 'visualization', 'image'
  ];

  const lowerQuery = query.toLowerCase();
  return keywords.some(keyword => lowerQuery.includes(keyword)) ||
         extractDrugNames(query).length > 0; // Also run PubChem if drug names are found
}

function needsChEMBLData(query) {
  const repurposingKeywords = [
    'repurpose', 'repurposing', 'drug repositioning', 'off-label', 'alternative use',
    'new indication', 'therapeutic switching', 'drug discovery', 'target identification',
    'mechanism of action', 'moa', 'pharmacology', 'binding affinity', 'potency',
    'structure-activity', 'sar', 'drug-target', 'polypharmacology'
  ];

  const lowerQuery = query.toLowerCase();
  return repurposingKeywords.some(keyword => lowerQuery.includes(keyword)) ||
         extractDrugNames(query).length > 0; // Also run ChEMBL if drug names are found
}

function needsRegulatoryInfo(query) {
  const regulatoryKeywords = [
    'fda', 'approval', 'regulatory', 'marketing status', 'discontinued',
    'withdrawn', 'nda', 'anda', 'bla', 'sponsor', 'manufacturer',
    'application', 'patent', 'exclusivity', 'orange book', 'risk',
    'safety', 'adverse events', 'recall', 'labeling', 'indication'
  ];

  const lowerQuery = query.toLowerCase();
  return regulatoryKeywords.some(keyword => lowerQuery.includes(keyword)) ||
         extractDrugNames(query).length > 0; // Also run openFDA if drug names are found
}

function needsTradeMarketData(query) {
  const tradeKeywords = [
    'trade', 'market', 'export', 'import', 'tariff', 'duty', 'customs',
    'wto', 'world trade', 'international trade', 'global market',
    'market access', 'trade barrier', 'trade agreement', 'free trade',
    'protectionism', 'quota', 'embargo', 'sanctions', 'trade war',
    'market size', 'market value', 'market share', 'pricing', 'cost',
    'affordability', 'generic', 'patent', 'competition', 'supply chain',
    'distribution', 'logistics', 'shipping', 'transport', 'border',
    'regulatory barrier', 'harmonization', 'standards', 'certification'
  ];

  const lowerQuery = query.toLowerCase();
  return tradeKeywords.some(keyword => lowerQuery.includes(keyword)) ||
         extractDrugNames(query).length > 0; // Also run WITS if drug names are found
}

function classifyQuery(query) {
  const factualPatterns = [
    /^what is\s/i, /^what are\s/i, /^when (did|was|were)\s/i,
    /^where (is|are|was)\s/i, /^(define|explain)\s/i,
    /^who (is|was|are)\s/i, /^identify\s/i
  ];

  const comparativePatterns = [/compare|versus|vs\.|differences between/i];
  const analyticalPatterns = [/why.*and.*how/i, /analyze|evaluate|assess|review/i];

  if (factualPatterns.some(p => p.test(query))) return 'factual';
  if (comparativePatterns.some(p => p.test(query))) return 'comparative';
  if (analyticalPatterns.some(p => p.test(query))) return 'analytical';

  return 'general';
}

// Node: Perplexity Research
async function perplexityNode(state) {
  console.log('[PERPLEXITY] Starting research query');

  try {
    const response = await axios.post(
      'https://api.perplexity.ai/chat/completions',
      {
        model: state.options?.model || 'sonar',
        messages: [{ role: 'user', content: state.query }],
        temperature: 0.2,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const result = {
      query: state.query,
      response: response.data.choices[0].message.content,
      model: state.options?.model || 'sonar',
      timestamp: new Date().toISOString()
    };

    console.log('[PERPLEXITY] Research completed successfully');

    // Return only the result field - no shared state modifications
    return {
      perplexityResult: result
    };

  } catch (error) {
    console.log(`[PERPLEXITY] Error: ${error.message}`);
    throw error;
  }
}

// Node: DrugBank Search
async function drugbankNode(state) {
  // Only run if analysis indicates DrugBank is needed
  if (!state.analysis?.needsDrugBank) {
    console.log('[DRUGBANK] Skipping - not needed for this query');
    return {}; // Return empty object for skipped nodes
  }

  console.log('[DRUGBANK] Starting smart search');

  try {
    const drugBankSearch = new DrugBankSearch();
    let allResults = [];
    let searchType = null;

    // If drug names are extracted, search for each specific drug
    if (state.analysis.drugNames && state.analysis.drugNames.length > 0) {
      console.log(`[DRUGBANK] Searching for ${state.analysis.drugNames.length} specific drugs: ${state.analysis.drugNames.join(', ')}`);
      
      for (const drugName of state.analysis.drugNames) {
        const result = await drugBankSearch.smartSearch(drugName, 5);
        if (result.results && result.results.length > 0) {
          allResults.push(...result.results);
          if (!searchType) searchType = result.search_type;
        }
      }
      
      // Remove duplicates based on drugbank_id
      const uniqueResults = allResults.filter((drug, index, self) =>
        index === self.findIndex(d => d.drugbank_id === drug.drugbank_id)
      );
      allResults = uniqueResults;
    } else {
      // Fallback to full query search
      const result = await drugBankSearch.smartSearch(state.query, 5);
      allResults = result.results;
      searchType = result.search_type;
    }

    const drugbankResult = {
      query: state.query,
      drugNames: state.analysis.drugNames || [],
      searchType: searchType,
      resultCount: allResults.length,
      results: allResults,
      timestamp: new Date().toISOString()
    };

    console.log(`[DRUGBANK] Found ${allResults.length} results`);

    // Return only the result field - no shared state modifications
    return {
      drugbankResult: drugbankResult
    };

  } catch (error) {
    console.log(`[DRUGBANK] Error: ${error.message}`);
    throw error;
  }
}

// Node: PubChem Search
async function pubchemNode(state) {
  // Only run if analysis indicates PubChem is needed
  if (!state.analysis?.needsPubChem) {
    console.log('[PUBCHEM] Skipping - not needed for this query');
    return {}; // Return empty object for skipped nodes
  }

  const drugNames = state.analysis.drugNames || [];

  if (!Array.isArray(drugNames) || drugNames.length === 0) {
    console.log('[PUBCHEM] No drug names found in analysis; skipping');
    return {
      pubchemResult: {
        found: false,
        drugName: null,
        message: 'No drug names available from analysis for PubChem lookup',
      },
    };
  }

  const primaryDrug = drugNames[0];
  console.log(`[PUBCHEM] Starting comprehensive search for: ${primaryDrug}`);

  try {
    const result = await comprehensivePubChemSearch(primaryDrug);

    console.log(
      `[PUBCHEM] Search completed for "${primaryDrug}": ${
        result.found ? 'Found' : 'Not found'
      }`
    );

    return {
      pubchemResult: result,
    };
  } catch (error) {
    console.log(`[PUBCHEM] Error: ${error.message}`);

    return {
      pubchemResult: {
        found: false,
        drugName: primaryDrug,
        error: true,
        message: `PubChem lookup failed: ${error.message}`,
      },
    };
  }
}

// Helper: PubChem comprehensive search
async function comprehensivePubChemSearch(drugName) {
  const baseUrl = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
  const encodedName = encodeURIComponent(drugName);

  // 1) Resolve name → CID(s)
  const cidResponse = await axios.get(
    `${baseUrl}/compound/name/${encodedName}/cids/JSON`,
    { timeout: 15000 }
  );

  const cids =
    cidResponse.data &&
    cidResponse.data.IdentifierList &&
    cidResponse.data.IdentifierList.CID
      ? cidResponse.data.IdentifierList.CID
      : [];

  if (!Array.isArray(cids) || cids.length === 0) {
    return {
      found: false,
      drugName,
      message: 'Compound not found in PubChem by name',
    };
  }

  const cid = cids[0];
  console.log(`[PUBCHEM] Found primary CID: ${cid}`);

  // 2) Core properties (add IUPACName + LiteratureCount)
  const propResponse = await axios.get(
    `${baseUrl}/compound/cid/${cid}/property/` +
      `MolecularFormula,MolecularWeight,CanonicalSMILES,InChIKey,IUPACName,LiteratureCount/JSON`,
    { timeout: 15000 }
  );

  const properties =
    propResponse.data &&
    propResponse.data.PropertyTable &&
    propResponse.data.PropertyTable.Properties &&
    propResponse.data.PropertyTable.Properties[0]
      ? propResponse.data.PropertyTable.Properties[0]
      : null;

  // 3) Synonyms
  let synonyms = [];
  try {
    const synResponse = await axios.get(
      `${baseUrl}/compound/cid/${cid}/synonyms/JSON`,
      { timeout: 15000 }
    );
    const infoList = synResponse.data?.InformationList?.Information || [];
    if (infoList.length > 0) {
      synonyms = infoList[0].Synonym || [];
    }
  } catch (e) {
    console.log(
      `[PUBCHEM] Synonym lookup failed for CID ${cid}: ${e.message}`
    );
  }

  // 4) Description
  let description = null;
  try {
    const descResponse = await axios.get(
      `${baseUrl}/compound/cid/${cid}/description/JSON`,
      { timeout: 15000 }
    );
    const infoList = descResponse.data?.InformationList?.Information || [];
    if (infoList.length > 0) {
      description = {
        title: infoList[0].Title || null,
        description: infoList[0].Description || null,
        sourceName: infoList[0].SourceName || null,
      };
    }
  } catch (e) {
    console.log(
      `[PUBCHEM] Description lookup failed for CID ${cid}: ${e.message}`
    );
  }

  // 5) PNG image (binary)
  let imageBase64 = null;
  try {
    const imgResponse = await axios.get(
      `${baseUrl}/compound/cid/${cid}/PNG`,
      {
        responseType: 'arraybuffer',
        timeout: 15000,
      }
    );
    imageBase64 = Buffer.from(imgResponse.data, 'binary').toString('base64');
  } catch (e) {
    console.log(
      `[PUBCHEM] PNG image fetch failed for CID ${cid}: ${e.message}`
    );
  }

  return {
    found: true,
    compoundId: cid,
    drugName,
    properties,
    synonyms,
    description,
    images: imageBase64
      ? { png: `data:image/png;base64,${imageBase64}` }
      : null,
    pubchemUrl: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`,
    dataRetrieved: {
      properties: !!properties,
      synonyms: synonyms.length > 0,
      description: !!description,
      images: !!imageBase64,
    },
    timestamp: new Date().toISOString(),
  };
}

// Node: ChEMBL Drug Repurposing Search
async function chemblNode(state) {
  if (!state.analysis?.needsChEMBL) {
    console.log('[CHEMBL] Skipping - not needed for this query');
    return {}; // Node skipped
  }

  console.log('[CHEMBL] Starting drug repurposing analysis');

  try {
    const {
      drugCandidateSelector,
      mechanismAndIndicationFetcher,
      targetAndActivityFetcher,
      safetyAnnotator,
      aggregator,
      searchDrugByName,
    } = require('./agents/chembl-agent');

    const queryDrugNames = state.analysis.drugNames || [];
    let drugList = [];

    // 1) If user mentioned specific drugs, try to resolve those first
    if (Array.isArray(queryDrugNames) && queryDrugNames.length > 0) {
      console.log(
        `[CHEMBL] Found ${queryDrugNames.length} drug names in query: ${queryDrugNames.join(
          ', '
        )}`
      );

      for (const rawName of queryDrugNames) {
        const drugName = (rawName || '').trim();
        if (!drugName) continue;

        console.log(`[CHEMBL] Searching ChEMBL for specific drug: ${drugName}`);
        try {
          const drugResults = await searchDrugByName(drugName);
          if (Array.isArray(drugResults) && drugResults.length > 0) {
            drugList.push(...drugResults);
          } else {
            console.log(
              `[CHEMBL] No ChEMBL hits for "${drugName}" (might be brand name or misspelt)`
            );
          }
        } catch (e) {
          console.log(
            `[CHEMBL] Error searching "${drugName}": ${e.message}`
          );
        }
      }

      // Deduplicate by molecule_chembl_id
      drugList = drugList.filter(
        (drug, index, self) =>
          index ===
          self.findIndex(
            (d) => d.molecule_chembl_id === drug.molecule_chembl_id
          )
      );

      console.log(
        `[CHEMBL] Total unique drugs resolved from query: ${drugList.length}`
      );
    }

    // 2) Fallback: if we still have no drugs, do general candidate selection
    if (drugList.length === 0) {
      console.log(
        '[CHEMBL] No specific ChEMBL drugs resolved from query; running generic candidate selection'
      );

      const drugSelection = await drugCandidateSelector({
        max_phase: 4, // approved / late-stage
        num_ro5_violations: 0,
        full_mwt_range: [200, 500],
        limit: 5, // keep it tight for prod
      });

      drugList = Array.isArray(drugSelection.drugs)
        ? drugSelection.drugs
        : [];
    }

    if (drugList.length === 0) {
      console.log('[CHEMBL] No drugs found to analyze at all');
      return {
        chemblResult: {
          drugs: [],
          total_count: 0,
          queryDrugNames,
          summary: 'No ChEMBL drugs found matching the query or selection criteria',
        },
      };
    }

    // 3) Mechanisms + indications
    const withMechanisms = await mechanismAndIndicationFetcher(drugList);

    // 4) Targets + activities
    const withTargets = await targetAndActivityFetcher(withMechanisms);

    // 5) Safety annotation
    const annotated = await safetyAnnotator(withTargets);

    // 6) Aggregation / summarization
    const baseResult = aggregator(annotated);

    const result = {
      ...baseResult,
      queryDrugNames,
    };

    console.log(
      `[CHEMBL] Analysis completed: ${result.total_count} drug profiles generated`
    );

    return {
      chemblResult: result,
    };
  } catch (error) {
    console.log(`[CHEMBL] Error: ${error.message}`);

    return {
      chemblResult: {
        drugs: [],
        total_count: 0,
        queryDrugNames: state.analysis?.drugNames || [],
        error: true,
        summary: `ChEMBL pipeline failed: ${error.message}`,
      },
    };
  }
}

// Node: openFDA Regulatory Search
async function openFdaNode(state) {
  // Only run if analysis indicates openFDA is needed
  if (!state.analysis?.needsOpenFDA) {
    console.log('[OPENFDA] Skipping - not needed for this query');
    return {}; // Return empty object for skipped nodes
  }

  console.log('[OPENFDA] Starting regulatory search');

  try {
    const { searchOpenFDAByDrugName } = require('./agents/openfda-agent');

    const results = [];
    for (const drugName of state.analysis.drugNames || []) {
      const fdaData = await searchOpenFDAByDrugName(drugName);

      results.push({
        drugName,
        matchCount: fdaData.length,
        labels: fdaData
      });
    }

    console.log(`[OPENFDA] Search completed: ${results.length} drugs processed`);

    // Return only the result field - no shared state modifications
    return {
      openfdaResult: results
    };

  } catch (error) {
    console.log(`[OPENFDA] Error: ${error.message}`);
    throw error;
  }
}

// Node: WITS Trade/Market Search
// COMMENTED OUT: WITS API currently has connectivity issues
/*
async function witsNode(state) {
  // Only run if analysis indicates WITS is needed
  if (!state.analysis?.needsWITS) {
    console.log('[WITS] Skipping - not needed for this query');
    return {}; // Return empty object for skipped nodes
  }

  console.log('[WITS] Starting trade/market analysis');

  try {
    const WITSAgent = require('./agents/wits-agent');
    const witsAgent = new WITSAgent();

    const result = await witsAgent.searchTradeData(state.query, {
      year: '2020' // Default to recent data
    });

    console.log(`[WITS] Analysis completed: ${result.totalResults} trade/market results`);

    // Return only the result field - no shared state modifications
    return {
      witsResult: result
    };

  } catch (error) {
    console.log(`[WITS] Error: ${error.message}`);
    throw error;
  }
}
*/

// Helper: Analyze regulatory risks from openFDA data
function analyzeRegulatoryRisks(openFdaResult) {
  const risks = {
    adverseEvents: [],
    recalls: [],
    warnings: [],
    discontinuations: [],
    riskSummary: '',
    riskLevel: 'low', // low, medium, high, critical
    totalEvents: 0
  };

  if (!openFdaResult.results || !Array.isArray(openFdaResult.results)) {
    return risks;
  }

  let adverseEventCount = 0;
  let recallCount = 0;
  let warningCount = 0;
  let discontinuationCount = 0;

  openFdaResult.results.forEach(record => {
    // Analyze adverse events
    if (record.adverse_events || record.patient?.reaction) {
      adverseEventCount++;
      const event = {
        date: record.receiptdate || record.report_date,
        reaction: record.patient?.reaction?.[0]?.reactionmeddrapt || 'Unknown reaction',
        outcome: record.patient?.reaction?.[0]?.reactionoutcome || 'Unknown',
        seriousness: record.serious || 'Unknown'
      };
      risks.adverseEvents.push(event);
    }

    // Analyze recalls
    if (record.reason_for_recall || record.classification) {
      recallCount++;
      const recall = {
        date: record.report_date,
        classification: record.classification,
        reason: record.reason_for_recall,
        product: record.product_description
      };
      risks.recalls.push(recall);
    }

    // Analyze warnings and discontinuations
    if (record.marketing_status || record.discontinued) {
      if (record.discontinued === 'true' || record.marketing_status === 'Discontinued') {
        discontinuationCount++;
        risks.discontinuations.push({
          product: record.brand_name || record.generic_name,
          date: record.discontinuation_date,
          reason: record.discontinuation_reason
        });
      }
    }

    // Check for warnings
    if (record.warnings || record.warnings_and_precautions) {
      warningCount++;
      risks.warnings.push({
        type: 'Label Warning',
        content: record.warnings || record.warnings_and_precautions,
        date: record.effective_time
      });
    }
  });

  risks.totalEvents = adverseEventCount + recallCount + warningCount + discontinuationCount;

  // Determine risk level
  if (recallCount > 0 || discontinuationCount > 2) {
    risks.riskLevel = 'critical';
  } else if (adverseEventCount > 10 || warningCount > 3) {
    risks.riskLevel = 'high';
  } else if (adverseEventCount > 5 || warningCount > 1) {
    risks.riskLevel = 'medium';
  }

  // Generate risk summary
  risks.riskSummary = generateRegulatoryRiskSummary(risks);

  return risks;
}

// Helper: Generate regulatory risk summary
function generateRegulatoryRiskSummary(risks) {
  const summaries = [];

  if (risks.recalls.length > 0) {
    summaries.push(`${risks.recalls.length} product recall(s) identified`);
  }

  if (risks.discontinuations.length > 0) {
    summaries.push(`${risks.discontinuations.length} product discontinuation(s)`);
  }

  if (risks.adverseEvents.length > 0) {
    summaries.push(`${risks.adverseEvents.length} adverse event(s) reported`);
  }

  if (risks.warnings.length > 0) {
    summaries.push(`${risks.warnings.length} safety warning(s)`);
  }

  if (summaries.length === 0) {
    return 'No significant regulatory risks identified';
  }

  return summaries.join('; ') + ` (Risk Level: ${risks.riskLevel.toUpperCase()})`;
}

// Helper: Analyze trade data from WITS
// COMMENTED OUT: WITS API issues
/*
function analyzeTradeData(witsResult) {
  const analysis = {
    countries: [],
    tariffSummary: '',
    tradeFlows: [],
    marketInsights: [],
    barriers: [],
    opportunities: [],
    overallAssessment: ''
  };

  if (!witsResult.results || !Array.isArray(witsResult.results)) {
    return analysis;
  }

  witsResult.results.forEach(countryResult => {
    const country = {
      name: countryResult.country,
      hsCode: countryResult.hsCode,
      tariffRate: null,
      tradeValue: null,
      insights: countryResult.summary?.marketInsights || []
    };

    // Extract tariff information
    if (countryResult.tariffData && countryResult.tariffData.simpleAverageTariff !== undefined) {
      country.tariffRate = countryResult.tariffData.simpleAverageTariff;
    }

    // Extract trade value
    if (countryResult.summary) {
      if (countryResult.summary.importValue) {
        country.tradeValue = countryResult.summary.importValue;
      }
      if (countryResult.summary.exportValue) {
        country.exportValue = countryResult.summary.exportValue;
      }
    }

    analysis.countries.push(country);

    // Collect market insights
    if (countryResult.summary?.marketInsights) {
      analysis.marketInsights.push(...countryResult.summary.marketInsights);
    }
  });

  // Generate tariff summary
  const tariffRates = analysis.countries
    .map(c => c.tariffRate)
    .filter(rate => rate !== null && rate !== undefined);

  if (tariffRates.length > 0) {
    const avgTariff = tariffRates.reduce((sum, rate) => sum + rate, 0) / tariffRates.length;
    const maxTariff = Math.max(...tariffRates);
    const minTariff = Math.min(...tariffRates);

    analysis.tariffSummary = `Average tariff: ${(avgTariff * 100).toFixed(1)}%, Range: ${(minTariff * 100).toFixed(1)}% - ${(maxTariff * 100).toFixed(1)}%`;
  }

  // Identify barriers and opportunities
  analysis.countries.forEach(country => {
    if (country.tariffRate > 0.15) { // >15% tariff
      analysis.barriers.push(`${country.name}: High tariff barrier (${(country.tariffRate * 100).toFixed(1)}%)`);
    } else if (country.tariffRate < 0.05) { // <5% tariff
      analysis.opportunities.push(`${country.name}: Low tariff barrier (${(country.tariffRate * 100).toFixed(1)}%)`);
    }
  });

  // Generate overall assessment
  analysis.overallAssessment = generateTradeAssessment(analysis);

  return analysis;
}
*/

// Helper: Generate trade assessment
// COMMENTED OUT: WITS API issues
/*
function generateTradeAssessment(analysis) {
  const assessments = [];

  if (analysis.barriers.length > 0) {
    assessments.push(`${analysis.barriers.length} countries with significant trade barriers`);
  }

  if (analysis.opportunities.length > 0) {
    assessments.push(`${analysis.opportunities.length} countries with favorable market access`);
  }

  if (analysis.countries.length > 0) {
    const countriesWithData = analysis.countries.filter(c => c.tradeValue || c.exportValue).length;
    assessments.push(`Trade data available for ${countriesWithData}/${analysis.countries.length} analyzed countries`);
  }

  if (assessments.length === 0) {
    return 'Limited trade data available for comprehensive assessment';
  }

  return assessments.join('; ');
}
*/

// Node: Aggregate Results
function aggregateNode(state) {
  log(state, 'AGGREGATE', 'Aggregating results from all agents');

  // Create agent logs based on results (since parallel nodes don't update shared logs)
  const agentLogs = {};

  if (state.perplexityResult) {
    agentLogs.perplexity = [{
      timestamp: state.perplexityResult.timestamp,
      agent: 'PERPLEXITY',
      level: 'INFO',
      message: 'Research completed successfully'
    }];
  }

  if (state.drugbankResult) {
    agentLogs.drugbank = [{
      timestamp: state.drugbankResult.timestamp,
      agent: 'DRUGBANK',
      level: 'INFO',
      message: `Found ${state.drugbankResult.resultCount} results`
    }];
  }

  if (state.pubchemResult) {
    agentLogs.pubchem = [{
      timestamp: state.pubchemResult.timestamp,
      agent: 'PUBCHEM',
      level: 'INFO',
      message: `Search completed: ${state.pubchemResult.found ? 'Found' : 'Not found'}`
    }];
  }

  if (state.chemblResult) {
    agentLogs.chembl = [{
      timestamp: state.chemblResult.timestamp,
      agent: 'CHEMBL',
      level: 'INFO',
      message: `Found ${state.chemblResult.total_count} drug repurposing profiles`
    }];
  }

  if (state.openfdaResult) {
    agentLogs.openfda = [{
      timestamp: state.openfdaResult.timestamp,
      agent: 'OPENFDA',
      level: 'INFO',
      message: `Found ${state.openfdaResult.totalRecords} regulatory records`
    }];
  }

  if (state.witsResult) {
    agentLogs.wits = [{
      timestamp: state.witsResult.timestamp,
      agent: 'WITS',
      level: 'INFO',
      message: `Found ${state.witsResult.totalResults} trade/market data results`
    }];
  }

  // Merge agent logs into execution log
  state.executionLog = state.executionLog || [];
  Object.values(agentLogs).forEach(logs => {
    if (logs && Array.isArray(logs)) {
      state.executionLog.push(...logs);
    }
  });
  // Sort logs by timestamp
  state.executionLog.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const aggregated = {
    query: state.query,
    analysis: state.analysis,
    timestamp: new Date().toISOString(),
    agentResults: {
      perplexity: state.perplexityResult,
      drugbank: state.drugbankResult,
      pubchem: state.pubchemResult,
      chembl: state.chemblResult,
      openfda: state.openfdaResult,
      wits: state.witsResult
    },
    summary: null,
    sources: [],
    drugs: [],
    structures: []
  };

  // Extract Perplexity summary
  if (state.perplexityResult) {
    aggregated.summary = state.perplexityResult.response;
  }

  // Extract DrugBank data
  if (state.drugbankResult && state.drugbankResult.resultCount > 0) {
    aggregated.drugs = state.drugbankResult.results;

    state.drugbankResult.results.forEach(drug => {
      aggregated.sources.push({
        title: `${drug.name} (DrugBank)`,
        url: `https://go.drugbank.com/drugs/${drug.drugbank_id}`,
        source: 'DrugBank'
      });
    });
  }

  // Extract PubChem data
  if (state.pubchemResult && state.pubchemResult.found) {
    aggregated.structures.push(state.pubchemResult);

    aggregated.sources.push({
      title: `${state.pubchemResult.drugName} Structure (PubChem)`,
      url: state.pubchemResult.pubchemUrl,
      source: 'PubChem'
    });
  }

  // Extract ChEMBL drug repurposing data
  if (state.chemblResult && state.chemblResult.total_count > 0) {
    aggregated.chemblProfiles = state.chemblResult.drugs;

    // Add ChEMBL sources
    aggregated.sources.push({
      title: `Drug Repurposing Profiles (${state.chemblResult.total_count} drugs)`,
      url: 'https://www.ebi.ac.uk/chembl/',
      source: 'ChEMBL'
    });
  }

  // Extract and analyze openFDA regulatory data for risks
  if (state.openfdaResult && state.openfdaResult.totalRecords > 0) {
    const regulatoryRisks = analyzeRegulatoryRisks(state.openfdaResult);
    aggregated.regulatoryRisks = regulatoryRisks;

    // Add regulatory sources
    aggregated.sources.push({
      title: `Regulatory Information (${state.openfdaResult.totalRecords} records)`,
      url: 'https://open.fda.gov',
      source: 'openFDA'
    });
  }

  // Extract and analyze WITS trade/market data
  // COMMENTED OUT: WITS API currently has connectivity issues
  /*
  if (state.witsResult && state.witsResult.totalResults > 0) {
    const tradeAnalysis = analyzeTradeData(state.witsResult);
    aggregated.tradeAnalysis = tradeAnalysis;

    // Add trade sources
    aggregated.sources.push({
      title: `Trade & Market Data (${state.witsResult.totalResults} countries)`,
      url: 'https://wits.worldbank.org',
      source: 'WITS World Bank'
    });
  }
  */

  return {
    ...state,
    aggregated: aggregated
  };
}// Node: Generate PDF
async function pdfNode(state) {
  log(state, 'PDF', 'Generating PDF report');

  try {
    const PDFAgent = require('./agents/pdf-agent');
    const pdfAgent = new PDFAgent();

    const result = await pdfAgent.execute({
      type: 'generate_report_pdf',
      report: state.aggregated
    });

    log(state, 'PDF', `PDF generated: ${result.data?.sizeKB || 0} KB`);

    return {
      ...state,
      pdfResult: result.data
    };

  } catch (error) {
    log(state, 'PDF', `Error: ${error.message}`, 'ERROR');
    return {
      ...state,
      pdfResult: { error: error.message }
    };
  }
}

// Helper: Convert report to markdown (simplified)
function reportToMarkdown(report) {
  let markdown = `# ${report.query || 'Research Report'}\n\n`;
  markdown += `**Generated**: ${report.timestamp}\n\n---\n\n`;

  if (report.summary) {
    markdown += `## Executive Summary\n\n${report.summary}\n\n`;
  }

  if (report.drugs && report.drugs.length > 0) {
    markdown += `## DrugBank Results\n\nFound ${report.drugs.length} drugs:\n\n`;
    report.drugs.forEach((drug, idx) => {
      markdown += `### ${idx + 1}. ${drug.name}\n\n`;
      markdown += `- **DrugBank ID**: ${drug.drugbank_id}\n`;
      if (drug.indication) markdown += `- **Indication**: ${drug.indication}\n`;
      markdown += '\n';
    });
  }

  return markdown;
}

// Build the StateGraph
const graph = new StateGraph(stateSchema);

// Add nodes
graph.addNode('start', startNode);
graph.addNode('drug-extraction', drugNameExtractionNode);
graph.addNode('query-analysis', queryAnalysisNode);
graph.addNode('perplexity', perplexityNode);
graph.addNode('drugbank', drugbankNode);
graph.addNode('pubchem', pubchemNode);
graph.addNode('chembl', chemblNode);
graph.addNode('openfda', openFdaNode);
// graph.addNode('wits', witsNode); // COMMENTED OUT: WITS API issues
graph.addNode('aggregate', aggregateNode);
graph.addNode('pdf', pdfNode);

// Add edges - PARALLEL EXECUTION
graph.addEdge('start', 'drug-extraction');
graph.addEdge('drug-extraction', 'query-analysis');
// After query analysis, run agents in parallel
graph.addEdge('query-analysis', 'perplexity');
graph.addEdge('query-analysis', 'drugbank');
graph.addEdge('query-analysis', 'pubchem');
graph.addEdge('query-analysis', 'chembl');
graph.addEdge('query-analysis', 'openfda');
// graph.addEdge('query-analysis', 'wits'); // COMMENTED OUT: WITS API issues
// Aggregate waits for all agents to complete
graph.addEdge('perplexity', 'aggregate');
graph.addEdge('drugbank', 'aggregate');
graph.addEdge('pubchem', 'aggregate');
graph.addEdge('chembl', 'aggregate');
graph.addEdge('openfda', 'aggregate');
// graph.addEdge('wits', 'aggregate'); // COMMENTED OUT: WITS API issues
graph.addEdge('aggregate', 'pdf');
graph.addEdge('pdf', END);

// Compile the graph
graph.setEntryPoint('start');
console.log('Compiling LangGraph...');
const compiledGraph = graph.compile();
console.log('LangGraph compiled successfully');

// Export the compiled graph and helper functions
module.exports = {
  compiledGraph,
  stateSchema,
  analyzeQuery,
  log
};