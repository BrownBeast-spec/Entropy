require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const Perplexity = require('@perplexity-ai/perplexity_ai');
const { generateStructuredSynthesisPrompt, classifyResearchQuery } = require('./config/researchPrompts');
const PDFAgent = require('./agents/pdf-agent');

// ACRF (Adaptive Contextual Research Framework) modules
const AdaptiveQueryAnalyzer = require('./acrf/queryAnalyzer');
const PromptMutationEngine = require('./acrf/promptMutation');
const DynamicOutputStructure = require('./acrf/outputStructuring');

// DrugBank integration
const DrugBankMultiSearch = require('./drugbank-multi-search');

// Initialize ACRF components
const queryAnalyzer = new AdaptiveQueryAnalyzer();
const promptMutator = new PromptMutationEngine();
const outputStructurer = new DynamicOutputStructure();

// Initialize DrugBank multi-search (enhanced with drug name extraction)
const drugBankSearch = new DrugBankMultiSearch();

const app = express();
const PORT = process.env.PORT || 3001;

// CORS configuration to allow all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
}));

// Handle preflight requests explicitly
app.options('*', cors());

app.use(express.json());

// Initialize Perplexity client
const perplexityClient = new Perplexity({
  apiKey: process.env.PERPLEXITY_API_KEY
});

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;
const PERPLEXITY_API_URL = 'https://api.perplexity.ai/chat/completions';
// Retry helper for transient network issues (DNS, timeouts)
async function withRetries(fn, { attempts = 3, baseDelay = 500, label = 'RETRY' } = {}) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try { return await fn(); } catch (err) {
      lastErr = err;
      const code = err.code || err.cause?.code || '';
      const msg = err.message || '';
      const transient = /EAI_AGAIN|ECONNRESET|ETIMEDOUT/i.test(code) || /fetch failed/i.test(msg);
      console.warn(`[${label}] Attempt ${i}/${attempts} failed (${code || msg})${transient && i < attempts ? ' – retrying' : ''}`);
      if (!transient || i === attempts) break;
      const delay = baseDelay * Math.pow(2, i - 1);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

// Query classification for adaptive decomposition
function classifyQuery(query) {
  const factualPatterns = [
    /^what is\s/i,
    /^what are\s/i,
    /^when (did|was|were)\s/i,
    /^where (is|are|was)\s/i,
    /^(define|explain)\s/i,
    /^who (is|was|are)\s/i,
    /^identify\s/i,  // Added for drug identification queries
    /drugs?|medications?|pharmaceuticals?/i  // Added for drug-related queries
  ];
  
  const howToPatterns = [
    /^how (do|does|to)\s/i,
    /^how can\s/i,
    /step by step/i,
    /tutorial|guide/i
  ];
  
  const comparativePatterns = [
    /compare|versus|vs\.|differences between/i,
    /better|worse|best|worst/i,
    /pros and cons|advantages and disadvantages/i,
    /\bor\b.*\bor\b/i // Multiple options
  ];
  
  const analyticalPatterns = [
    /why.*and.*how/i,
    /analyze|evaluate|assess|review/i,
    /impact.*on|effect.*on/i,
    /relationship between/i
  ];
  
  const creativePatterns = [
    /ideas|suggestions|brainstorm/i,
    /creative|innovative/i,
    /examples of/i
  ];
  
  // Classify by priority
  if (comparativePatterns.some(p => p.test(query))) {
    return 'comparative';
  }
  
  if (analyticalPatterns.some(p => p.test(query))) {
    return 'analytical';
  }
  
  if (creativePatterns.some(p => p.test(query))) {
    return 'creative';
  }
  
  if (factualPatterns.some(p => p.test(query))) {
    return 'factual';
  }
  
  if (howToPatterns.some(p => p.test(query))) {
    return 'factual'; // How-to queries benefit from factual accuracy
  }
  
  // Check query length - shorter queries are likely factual
  if (query.split(' ').length <= 5) {
    return 'factual';
  }
  
  // Default to analytical for medium complexity
  return 'analytical';
}

// Get optimal model settings based on query type
function getOptimalSettings(queryType, stage = 'decomposition') {
  const settings = {
    factual: {
      decomposition: { temperature: 0.1, maxTokens: 400 },
      synthesis: { temperature: 0.1, maxTokens: 1500 }
    },
    analytical: {
      decomposition: { temperature: 0.2, maxTokens: 500 },
      synthesis: { temperature: 0.3, maxTokens: 2000 }
    },
    comparative: {
      decomposition: { temperature: 0.2, maxTokens: 500 },
      synthesis: { temperature: 0.2, maxTokens: 2500 }
    },
    creative: {
      decomposition: { temperature: 0.3, maxTokens: 500 },
      synthesis: { temperature: 0.5, maxTokens: 2000 }
    }
  };
  
  const typeSettings = settings[queryType] || settings.analytical;
  return typeSettings[stage] || typeSettings.synthesis;
}

// Authority tiers for academic and research sources
const authorityTiers = {
  tier1: [
    { name: 'Scopus', domain: 'scopus.com', weight: 0.95 },
    { name: 'Web of Science', domain: 'webofscience.com', weight: 0.94 },
    { name: 'Google Scholar', domain: 'scholar.google.com', weight: 0.92 },
    { name: 'CORE', domain: 'core.ac.uk', weight: 0.91 },
    { name: 'DOAJ', domain: 'doaj.org', weight: 0.90 }
  ],
  tier2Medical: [
    { name: 'PubMed', domain: 'pubmed.ncbi.nlm.nih.gov', weight: 0.93 },
    { name: 'PubMed Central', domain: 'pmc.ncbi.nlm.nih.gov', weight: 0.92 },
    { name: 'Cochrane Library', domain: 'cochranelibrary.com', weight: 0.92 },
    { name: 'EMBASE', domain: 'embase.com', weight: 0.91 }
  ],
  tier2Engineering: [
    { name: 'IEEE Xplore', domain: 'ieeexplore.ieee.org', weight: 0.92 },
    { name: 'IEEE', domain: 'ieee.org', weight: 0.90 },
    { name: 'arXiv', domain: 'arxiv.org', weight: 0.89 }
  ],
  tier2Education: [
    { name: 'ERIC', domain: 'eric.ed.gov', weight: 0.91 }
  ],
  tier3OpenAccess: [
    { name: 'ScienceOpen', domain: 'scienceopen.com', weight: 0.88 },
    { name: 'SSRN', domain: 'ssrn.com', weight: 0.87 },
    { name: 'Unpaywall', domain: 'unpaywall.org', weight: 0.85 }
  ],
  tier4Government: [
    { name: 'World Bank OKR', domain: 'openknowledge.worldbank.org', weight: 0.89 },
    { name: 'ONOS India', domain: 'onos.gov.in', weight: 0.88 },
    { name: 'Shodh Ganga', domain: 'shodhganga.inflibnet.ac.in', weight: 0.87 },
    { name: 'OGD India', domain: 'data.gov.in', weight: 0.86 }
  ],
  // Drug Repurposing & Pharma Regulatory - TIER 1 (Highest Priority)
  tierFDARegulatory: [
    { name: 'FDA Drugs', domain: 'fda.gov/drugs', weight: 0.96 },
    { name: 'FDA AccessData', domain: 'accessdata.fda.gov', weight: 0.96 },
    { name: 'FDA Orange Book', domain: 'fda.gov/industry/fda-orange-book', weight: 0.95 },
    { name: 'ClinicalTrials.gov', domain: 'clinicaltrials.gov', weight: 0.95 },
    { name: 'FDA FAERS', domain: 'fda.gov/drugs/surveillance/fdas-adverse-event-reporting-system', weight: 0.94 },
    { name: 'openFDA', domain: 'open.fda.gov', weight: 0.94 }
  ],
  // Drug Information Databases - High Priority
  tierDrugDatabases: [
    { name: 'DrugBank', domain: 'drugbank.ca', weight: 0.93 },
    { name: 'PubChem', domain: 'pubchem.ncbi.nlm.nih.gov', weight: 0.92 },
    { name: 'ChemSpider', domain: 'chemspider.com', weight: 0.88 },
    { name: 'Pharos', domain: 'pharos.nih.gov', weight: 0.90 },
    { name: 'UniProt', domain: 'uniprot.org', weight: 0.90 },
    { name: 'KEGG', domain: 'kegg.jp', weight: 0.89 },
    { name: 'Reactome', domain: 'reactome.org', weight: 0.89 }
  ],
  // Pharma Market Intelligence
  tierPharmaIntelligence: [
    { name: 'IQVIA', domain: 'iqvia.com', weight: 0.89 },
    { name: 'Evaluate Pharma', domain: 'evaluate.com', weight: 0.88 },
    { name: 'Fierce Pharma', domain: 'fiercepharma.com', weight: 0.75 },
    { name: 'Endpoints News', domain: 'endpoints.com', weight: 0.75 },
    { name: 'Pharmaceutical Technology', domain: 'pharmaceutical-technology.com', weight: 0.80 }
  ],
  // Patent & IP Resources
  tierPatents: [
    { name: 'USPTO', domain: 'uspto.gov', weight: 0.92 },
    { name: 'Google Patents', domain: 'patents.google.com', weight: 0.90 },
    { name: 'Espacenet', domain: 'espacenet.ec.europa.eu', weight: 0.90 },
    { name: 'WIPO', domain: 'wipo.int', weight: 0.91 },
    { name: 'Lens Patents', domain: 'lens.org', weight: 0.87 }
  ],
  // Rare Disease & Orphan Drugs
  tierRareDisease: [
    { name: 'GARD', domain: 'rarediseases.info.nih.gov', weight: 0.92 },
    { name: 'NORD', domain: 'nord.org', weight: 0.90 },
    { name: 'Orphanet', domain: 'orpha.net', weight: 0.91 },
    { name: 'FDA Orphan Drugs', domain: 'fda.gov/drugs/development-approval-process-drugs/designation-orphan-drugs', weight: 0.93 }
  ],
  // Real-World Evidence & Health Data
  tierRealWorldData: [
    { name: 'CMS Research', domain: 'cms.gov/research-statistics-data-and-systems', weight: 0.90 },
    { name: 'AHRQ', domain: 'ahrq.gov', weight: 0.89 },
    { name: 'AHRQ HCUP', domain: 'ahrq.gov/data/hcup', weight: 0.89 }
  ],
  // Disease-Specific Organizations
  tierDiseaseSpecific: [
    { name: 'NCI Cancer', domain: 'cancer.gov', weight: 0.92 },
    { name: 'SEER Cancer Stats', domain: 'seer.cancer.gov', weight: 0.90 },
    { name: 'NINDS', domain: 'ninds.nih.gov', weight: 0.90 },
    { name: 'NIAID', domain: 'niaid.nih.gov', weight: 0.90 },
    { name: 'NIDDK', domain: 'niddk.nih.gov', weight: 0.90 },
    { name: 'Alzheimers Assoc', domain: 'alz.org', weight: 0.85 },
    { name: 'Parkinsons', domain: 'parkinson.org', weight: 0.85 },
    { name: 'AHA', domain: 'heart.org', weight: 0.87 },
    { name: 'ACC', domain: 'acc.org', weight: 0.87 },
    { name: 'Endocrine Society', domain: 'endocrine.org', weight: 0.85 },
    { name: 'Rheumatology', domain: 'rheumatology.org', weight: 0.85 },
    { name: 'ASM Microbiology', domain: 'asm.org', weight: 0.86 },
    { name: 'MDA', domain: 'mda.org', weight: 0.83 }
  ],
  // International Regulatory
  tierInternationalReg: [
    { name: 'EMA', domain: 'ema.europa.eu', weight: 0.93 },
    { name: 'Health Canada', domain: 'health-products.canada.ca', weight: 0.90 },
    { name: 'PMDA Japan', domain: 'pmda.go.jp', weight: 0.88 }
  ],
  // Health Economics & HEOR
  tierHealthEconomics: [
    { name: 'ISPOR', domain: 'ispor.org', weight: 0.87 },
    { name: 'ICER', domain: 'icer-review.org', weight: 0.86 },
    { name: 'Health Affairs', domain: 'healthaffairs.org', weight: 0.85 }
  ],
  // NIH & Federal Research
  tierNIHResearch: [
    { name: 'NIH', domain: 'nih.gov', weight: 0.93 },
    { name: 'NCATS', domain: 'ncats.nih.gov', weight: 0.91 },
    { name: 'NIH RePORTER', domain: 'reporter.nih.gov', weight: 0.89 },
    { name: 'NCBI Research', domain: 'ncbi.nlm.nih.gov', weight: 0.91 }
  ],
  // Clinical Guidelines & Standards
  tierClinicalGuidelines: [
    { name: 'ICH Guidelines', domain: 'ich.org', weight: 0.92 },
    { name: 'FDA Guidance', domain: 'fda.gov/regulatory-information/search-fda-guidance-documents', weight: 0.94 },
    { name: 'FDA Drug Guidance', domain: 'fda.gov/drugs/guidance-compliance-regulatory-information', weight: 0.94 },
    { name: 'ICH GCP', domain: 'ichgcp.org', weight: 0.88 }
  ],
  // Professional Societies
  tierProfessionalSocieties: [
    { name: 'ISPE', domain: 'ispe.org', weight: 0.84 },
    { name: 'ACCP', domain: 'accp.com', weight: 0.83 },
    { name: 'ASIP', domain: 'asip.org', weight: 0.82 }
  ],
  // Academic Institutions
  tierAcademicInstitutions: [
    { name: 'Johns Hopkins', domain: 'jhu.edu', weight: 0.89 },
    { name: 'Stanford Research', domain: 'stanford.edu/research', weight: 0.88 },
    { name: 'UF CTSI', domain: 'ctsi.ufl.edu', weight: 0.85 }
  ],
  // Genomics & Biomarkers
  tierGenomics: [
    { name: 'NCBI GRC', domain: 'ncbi.nlm.nih.gov/grc', weight: 0.90 },
    { name: 'PharmGKB', domain: 'pharmgkb.org', weight: 0.89 },
    { name: 'GENCODE', domain: 'gencodegenes.org', weight: 0.88 },
    { name: 'HUGO', domain: 'genenames.org', weight: 0.88 },
    { name: 'FDA Companion Dx', domain: 'fda.gov/medical-devices/in-vitro-diagnostics/companion-diagnostics', weight: 0.90 }
  ],
  // AI & Innovation
  tierAIInnovation: [
    { name: 'BenevolentAI', domain: 'benevolent.com', weight: 0.82 },
    { name: 'DeepMind AlphaFold', domain: 'deepmind.com/research/alphafold', weight: 0.85 }
  ],
  // Market Research
  tierMarketResearch: [
    { name: 'Grand View Research', domain: 'grandviewresearch.com', weight: 0.73 },
    { name: 'Statista Pharma', domain: 'statista.com/markets/401/topic/422', weight: 0.75 }
  ],
  // Patient Advocacy
  tierPatientAdvocacy: [
    { name: 'Smart Patients', domain: 'smartpatients.com', weight: 0.68 },
    { name: 'PatientsLikeMe', domain: 'patientslikeme.com', weight: 0.68 },
    { name: 'Patient Advocacy', domain: 'patientadvocacy.org', weight: 0.70 }
  ],
  // General Authority
  tierGeneralAuthority: [
    { name: 'Educational', domain: '.edu', weight: 0.88 },
    { name: 'Government', domain: '.gov', weight: 0.85 },
    { name: 'Stack Overflow', domain: 'stackoverflow.com', weight: 0.82 },
    { name: 'GitHub', domain: 'github.com', weight: 0.78 },
    { name: 'Wikipedia', domain: 'wikipedia.org', weight: 0.72 }
  ],
  // Lower Authority
  tierLowAuthority: [
    { name: 'Medium', domain: 'medium.com', weight: 0.50 },
    { name: 'Reddit', domain: 'reddit.com', weight: 0.40 },
    { name: 'Quora', domain: 'quora.com', weight: 0.30 }
  ]
};

// Calculate relevance score for search results
function calculateRelevanceScore(result) {
  let score = 0;
  
  try {
    const url = result.url || '';
    const domain = url.toLowerCase();
    
    // Flatten all authority sources
    const allSources = [
      ...authorityTiers.tier1,
      ...authorityTiers.tier2Medical,
      ...authorityTiers.tier2Engineering,
      ...authorityTiers.tier2Education,
      ...authorityTiers.tier3OpenAccess,
      ...authorityTiers.tier4Government,
      ...authorityTiers.tierGeneralAuthority,
      ...authorityTiers.tierLowAuthority
    ];
    
    // Find matching source and apply weight
    let authorityScore = 0.35; // Default for unknown domains
    for (const source of allSources) {
      if (domain.includes(source.domain.toLowerCase())) {
        authorityScore = source.weight;
        break;
      }
    }
    score += authorityScore;
    
    // Recency penalty (if date is available and > 2 years old)
    if (result.date) {
      const resultDate = new Date(result.date);
      const ageInDays = (Date.now() - resultDate.getTime()) / (1000 * 60 * 60 * 24);
      if (ageInDays > 730) {
        score -= 0.1;
      } else if (ageInDays < 365) {
        score += 0.05; // Bonus for recent content
      }
    }
    
    // Snippet quality (minimum length check)
    if (result.snippet && result.snippet.length > 150) {
      score += 0.1;
    }
    
    // Title quality (not generic)
    if (result.title && result.title.length > 10 && !result.title.includes('Untitled')) {
      score += 0.05;
    }
    
  } catch (error) {
    console.warn('Error calculating relevance score:', error.message);
  }
  
  return Math.min(Math.max(score, 0), 1.0); // Clamp between 0 and 1
}

// Rank and filter search results
function rankSearchResults(results, maxResults = 25) {
  if (!Array.isArray(results) || results.length === 0) {
    return [];
  }
  
  return results
    .map(result => ({
      ...result,
      relevanceScore: calculateRelevanceScore(result)
    }))
    .filter(r => r.relevanceScore > 0.35) // Filter low-quality results (lowered threshold for more sources)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, maxResults);
}

// Calculate similarity between two strings (simple Jaccard similarity)
function calculateSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  
  const words1 = new Set(str1.toLowerCase().split(/\s+/));
  const words2 = new Set(str2.toLowerCase().split(/\s+/));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return intersection.size / union.size;
}

// Deduplicate results by semantic similarity
function deduplicateResults(results, threshold = 0.7) {
  if (!Array.isArray(results) || results.length === 0) {
    return [];
  }
  
  const deduplicated = [];
  
  for (const result of results) {
    const snippet = result.snippet || result.title || '';
    let isDuplicate = false;
    
    for (const existing of deduplicated) {
      const existingSnippet = existing.snippet || existing.title || '';
      const similarity = calculateSimilarity(snippet, existingSnippet);
      
      if (similarity > threshold) {
        isDuplicate = true;
        break;
      }
    }
    
    if (!isDuplicate) {
      deduplicated.push(result);
    }
  }
  
  console.log(`[DATA] Deduplication: ${results.length} → ${deduplicated.length} results`);
  return deduplicated;
}

// Detect conflicts in findings
function detectConflicts(resultGroups) {
  const conflicts = [];
  
  // Simple heuristic: look for contradictory words in snippets
  const contradictionPatterns = [
    ['increase', 'decrease'],
    ['yes', 'no'],
    ['true', 'false'],
    ['better', 'worse'],
    ['faster', 'slower']
  ];
  
  // Compare snippets across different queries
  for (let i = 0; i < resultGroups.length; i++) {
    for (let j = i + 1; j < resultGroups.length; j++) {
      const group1 = resultGroups[i];
      const group2 = resultGroups[j];
      
      for (const result1 of group1.results) {
        for (const result2 of group2.results) {
          const text1 = (result1.snippet || '').toLowerCase();
          const text2 = (result2.snippet || '').toLowerCase();
          
          for (const [word1, word2] of contradictionPatterns) {
            if (text1.includes(word1) && text2.includes(word2)) {
              conflicts.push({
                query1: group1.query,
                query2: group2.query,
                type: `${word1} vs ${word2}`
              });
            }
          }
        }
      }
    }
  }
  
  return conflicts;
}

// Preprocess results for synthesis
function preprocessResultsForSynthesis(accumulatedData) {
  // Flatten all results
  const allResults = [];
  accumulatedData.subQueries.forEach(sq => {
    const results = Array.isArray(sq.results) ? sq.results : [];
    results.forEach(result => {
      allResults.push({
        ...result,
        sourceQuery: sq.query
      });
    });
  });
  
  // Deduplicate
  const dedupedResults = deduplicateResults(allResults, 0.75);
  
  // Create structured summary
  const structuredSummary = dedupedResults
    .map((r, i) => `**[${i+1}]** ${r.title || 'Untitled'}\n${r.snippet || 'No description'}\n*Source: ${r.url}*`)
    .join('\n\n');
  
  // Detect conflicts
  const conflicts = detectConflicts(accumulatedData.subQueries);
  
  return {
    summary: structuredSummary,
    metadata: {
      totalSources: dedupedResults.length,
      originalCount: allResults.length,
      conflictFlags: conflicts.length > 0 ? conflicts : null
    },
    dedupedResults
  };
}

// Query decomposition endpoint using Perplexity
// Query decomposition endpoint using Perplexity (clean implementation)
app.post('/api/decompose', async (req, res) => {
  try {
    const { query, model = 'sonar' } = req.body;
    console.log(`[MODEL] Using model: ${model}`);
    const complexity = classifyQuery(query);
    console.log('[SEARCH] Query complexity:', complexity);
    if (complexity === 'factual') {
      return res.json({ subQueries: [query], complexity, decomposed: false });
    }
    const settings = getOptimalSettings(complexity, 'decomposition');
    console.log(`[TARGET] Using settings for ${complexity}:`, settings);
    const response = await withRetries(() => axios.post(
      PERPLEXITY_API_URL,
      {
        model,
        messages: [
          { role: 'system', content: 'You are a query decomposition expert. Return only a JSON array of strings.' },
          { role: 'user', content: `Break this into 3-5 searchable sub-questions. Return ONLY a JSON array.\n\nQuery: "${query}"\n\nJSON array:` }
        ],
        temperature: settings.temperature,
        max_tokens: settings.maxTokens
      },
      { headers: { 'Authorization': `Bearer ${PERPLEXITY_API_KEY}`, 'Content-Type': 'application/json' } }
    ), { attempts: 3, baseDelay: 700, label: 'DECOMPOSE' });
    const content = response.data.choices[0].message.content.trim();
    const jsonMatch = content.match(/\[[\s\S]*?\]/);
    if (jsonMatch) {
      const subQueries = JSON.parse(jsonMatch[0]);
      return res.json({ subQueries: subQueries.slice(0, 5), complexity, decomposed: true });
    }
    console.log('⚠️  Could not parse JSON, using original query');
    return res.json({ subQueries: [query], complexity, decomposed: false });
  } catch (error) {
    console.error('[ERROR] Decomposition error:', error.message);
    return res.json({ subQueries: [req.body.query], complexity: 'unknown', decomposed: false });
  }
});

// Multi-search endpoint with DrugBank integration (clean implementation + retries)
app.post('/api/search', async (req, res) => {
  try {
    const { queries } = req.body;
    console.log('[SEARCH] Searching for', queries.length, 'queries...');
    const isDrugRelated = queries.some(q => drugBankSearch.isDrugRelatedQuery(q));
    const searchPromises = [
      withRetries(() => perplexityClient.search.create({
        query: queries,
        maxResults: 30,
        maxTokensPerPage: 1024
      }), { attempts: 3, baseDelay: 800, label: 'SEARCH' })
    ];
    if (isDrugRelated) {
      console.log('[DRUGBANK] Drug-related query detected, searching DrugBank with multi-drug extraction...');
      const drugBankPromises = queries.map(q => drugBankSearch.multiDrugSearch(q, 10).catch(() => ({ query: q, results: [], search_type: null, extractedDrugNames: [] })));
      searchPromises.push(Promise.all(drugBankPromises));
    }
    const searchResults = await Promise.all(searchPromises);
    const search = searchResults[0];
    const drugBankResults = searchResults[1] || [];
    let results = search.results;
    if (!Array.isArray(results)) results = [results];
    results = results.map(r => Array.isArray(r) ? r : [r]);
    if (drugBankResults.length > 0) {
      results = results.map((queryResults, index) => {
        const drugResults = drugBankResults[index];
        if (drugResults && drugResults.results && drugResults.results.length > 0) {
          const formattedDrugResults = drugResults.results.map(drug => ({
            title: `${drug.name} (DrugBank)`,
            url: `https://go.drugbank.com/drugs/${drug.drugbank_id}`,
            snippet: drug.indication || drug.description || 'No description available',
            source: 'DrugBank',
            drugbank_data: {
              drugbank_id: drug.drugbank_id,
              mechanism: drug.mechanism_of_action,
              targets: drug.target_count || 0,
              interactions: drug.interaction_count || 0,
              groups: drug.groups || [],
              search_type: drugResults.search_type
            },
            relevanceScore: 0.93
          }));
          return [...formattedDrugResults, ...queryResults];
        }
        return queryResults;
      });
    }
    const rankedResults = results.map(qr => rankSearchResults(qr, 25));
    const totalResults = rankedResults.reduce((sum, arr) => sum + arr.length, 0);
    const drugBankCount = rankedResults.reduce((sum, arr) => sum + arr.filter(r => r.source === 'DrugBank').length, 0);
    console.log(`[OK] Search completed: ${totalResults} total results (${drugBankCount} from DrugBank)`);
    res.json({ results: rankedResults });
  } catch (error) {
    console.error('[ERROR] Search error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Synthesis endpoint using Perplexity with ACRF (Adaptive Contextual Research Framework)
app.post('/api/synthesize', async (req, res) => {
  try {
    const { accumulatedData, cotContext, model = 'sonar' } = req.body;
    console.log(`[MODEL] Using model: ${model}`);
    
    console.log('\n[ACRF] ACRF: Starting Adaptive Contextual Research Framework...');
    
    // Check for Chain of Thought context
    if (cotContext && cotContext.previousQueries && cotContext.previousQueries.length > 0) {
      console.log(`[COT] CoT: Detected ${cotContext.previousQueries.length} previous queries in session`);
      console.log(`[COT] CoT: Relationship type: ${cotContext.relationshipToNew}`);
    }
    
    // === LAYER 1: Query Analysis ===
    console.log('[SEARCH] LAYER 1: Analyzing query dimensions...');
    const queryAnalysis = queryAnalyzer.analyzeQuery(accumulatedData.originalQuery);
    const analysisSummary = queryAnalyzer.summarizeAnalysis(queryAnalysis);
    console.log('[DATA] Analysis:', analysisSummary);
    
    // Determine optimal synthesis settings
    const complexity = classifyQuery(accumulatedData.originalQuery);
    const settings = getOptimalSettings(complexity, 'synthesis');
    
    // Force expert depth for comprehensive analysis - always use maximum tokens
    settings.maxTokens = 4000; // Always use max tokens for comprehensive 12-stage reports
    settings.temperature = 0.3; // Balanced creativity for detailed analysis
    
    console.log(`[TARGET] Synthesis settings (${complexity}, ${queryAnalysis.depth_flag}):`, settings);
    
    // Preprocess and deduplicate results
    const preprocessed = preprocessResultsForSynthesis(accumulatedData);
    
    // === LAYER 2: Prompt Mutation ===
    console.log('[MUTATION] LAYER 2: Generating adaptive prompt variants...');
    const mutatedPrompt = promptMutator.generatePromptVariants(queryAnalysis, accumulatedData);
    console.log(`[OK] Selected mutation strategy: ${mutatedPrompt.name}`);
    
    // === LAYER 4: Dynamic Output Structuring ===
    console.log('[LAYER] LAYER 4: Building dynamic output structure...');
    const outputStructure = outputStructurer.buildOutputStructure(queryAnalysis);
    const formattingInstructions = outputStructurer.generateFormattingInstructions(outputStructure);
    console.log(`[OUTPUT] Output format: ${outputStructure.format} (${outputStructure.stages.length} stages)`);
    
    // === Construct Final Synthesis Prompt ===
    let synthesisPrompt = mutatedPrompt.prompt;
    
    // Add Chain of Thought context if available
    if (cotContext && cotContext.previousQueries && cotContext.previousQueries.length > 0) {
      synthesisPrompt += `\n\n**CHAIN OF THOUGHT CONTEXT:**\n`;
      synthesisPrompt += `Session ID: ${cotContext.sessionId}\n`;
      synthesisPrompt += `Relationship to current query: ${cotContext.relationshipToNew}\n\n`;
      synthesisPrompt += `**Previous Research in this Session:**\n`;
      cotContext.previousQueries.forEach((prev, idx) => {
        synthesisPrompt += `\n${idx + 1}. Previous Query: "${prev.query}"\n`;
        if (prev.keyFindings && prev.keyFindings.length > 0) {
          synthesisPrompt += `   Key Findings:\n`;
          prev.keyFindings.forEach(finding => {
            synthesisPrompt += `   - ${finding}\n`;
          });
        }
      });
      synthesisPrompt += `\n**Instructions:** Build upon the previous research context. ${cotContext.relationshipToNew === 'follow_up' ? 'This is a follow-up question - reference and expand on previous findings.' : cotContext.relationshipToNew === 'related' ? 'This query is related to previous research - make connections where relevant.' : 'This is a new topic - provide fresh analysis.'}\n\n`;
    }
    
    // Add preprocessed data
    synthesisPrompt += `\n\n**Deduplicated Sources (${preprocessed.metadata.totalSources} from ${preprocessed.metadata.originalCount} original):**\n\n${preprocessed.summary}\n`;
    
    // Add conflict information if present
    if (preprocessed.metadata.conflictFlags && preprocessed.metadata.conflictFlags.length > 0) {
      synthesisPrompt += `\n**Detected Conflicts:** ${preprocessed.metadata.conflictFlags.map(c => `${c.type} between "${c.query1}" and "${c.query2}"`).join(', ')}\n`;
    }
    
    // Add dynamic output formatting instructions
    synthesisPrompt += formattingInstructions;

    const response = await axios.post(
      PERPLEXITY_API_URL,
      {
        model: model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert pharmaceutical research analyst specializing in drug repurposing strategy. Synthesize comprehensive 12-stage market research reports with deep analysis, quantitative data, and strategic insights. Each stage must include: specific data points with citations, comparative tables, financial projections, regulatory analysis, and actionable recommendations. Use structured markdown with ## headings for stages, bullet points, tables, and cite sources as [Source, Year]. Provide expert-level detail appropriate for pharmaceutical executives, R&D strategists, and board review. Focus on 2023-2025 data and real-world evidence.'
          },
          {
            role: 'user',
            content: synthesisPrompt
          }
        ],
        temperature: settings.temperature,
        max_tokens: settings.maxTokens
      },
      {
        headers: {
          'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const summary = response.data.choices[0].message.content;
    console.log('[OK] Summary generated:', summary.length, 'characters');

    res.json({
      summary,
      sources: preprocessed.dedupedResults.map(r => ({
        title: r.title || 'Untitled',
        url: r.url || '',
        date: r.date || null,
        sourceQuery: r.sourceQuery
      })),
      metadata: {
        queriesExecuted: accumulatedData.subQueries.length,
        resultsRetrieved: preprocessed.metadata.totalSources,
        deduplicatedFrom: preprocessed.metadata.originalCount,
        conflicts: preprocessed.metadata.conflictFlags,
        timestamp: accumulatedData.timestamp
      }
    });
  } catch (error) {
    console.error('[ERROR] Synthesis error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Multi-Agent System endpoint
const { compiledGraph } = require('./langgraph-workflow');

app.post('/api/multi-agent-research', async (req, res) => {
  try {
    const { query, options } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    console.log('[MULTI-AGENT] Starting research workflow...');
    console.log('[MULTI-AGENT] Query:', query);

    // Execute LangGraph workflow
    const initialState = {
      query: query,
      options: options || {},
      metadata: { startTime: Date.now() },
      analysis: {},
      perplexityResult: null,
      drugbankResult: null,
      pubchemResult: null,
      aggregated: null,
      pdfResult: null,
      executionLog: []
    };

    console.log('[MULTI-AGENT] Invoking LangGraph...');
    const finalState = await compiledGraph.invoke(initialState);
    console.log('[MULTI-AGENT] LangGraph completed');

    // Format response similar to old master agent
    const result = {
      success: true,
      query: query,
      report: finalState.aggregated,
      executionLog: finalState.executionLog,
      duration: Date.now() - finalState.metadata.startTime,
      timestamp: new Date().toISOString()
    };

    console.log('[MULTI-AGENT] Workflow completed successfully');
    console.log('[MULTI-AGENT] Duration:', result.duration, 'ms');
    res.json(result);

  } catch (error) {
    console.error('[MULTI-AGENT] Error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ error: 'Multi-agent workflow failed', details: error.message });
  }
});

// Get multi-agent system status
app.get('/api/multi-agent-status', (req, res) => {
  try {
    const status = {
      system: 'LangGraph Multi-Agent Workflow',
      status: 'active',
      agents: ['perplexity', 'drugbank', 'pubchem', 'pdf'],
      timestamp: new Date().toISOString()
    };
    res.json(status);
  } catch (error) {
    console.error('[MULTI-AGENT] Status error:', error.message);
    res.status(500).json({ error: 'Failed to get system status', details: error.message });
  }
});

// PDF Generation endpoint using Pandoc + LaTeX Agent
app.post('/api/generate-pdf', async (req, res) => {
  try {
    const { markdownContent, metadata } = req.body;

    if (!markdownContent) {
      return res.status(400).json({ error: 'Markdown content is required' });
    }

    console.log('[PDF] Generating PDF with Pandoc + LaTeX Agent...');
    console.log('Query:', metadata?.query);
    console.log('Content length:', markdownContent.length);

    // Initialize PDF Agent
    const pdfAgent = new PDFAgent('pdf-endpoint-worker');
    
    // Execute PDF generation task
    const result = await pdfAgent.execute({
      type: 'generate_pdf',
      markdownContent: markdownContent,
      metadata: metadata || {},
      outputPath: null // Generate temporary file
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    const pdfBuffer = result.data.buffer;
    const filename = `entropy-research-${Date.now()}.pdf`;
    
    // Set proper headers before sending
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });

    // Send PDF buffer
    res.end(pdfBuffer, 'binary');
    console.log('[OK] PDF generated and sent successfully');
    console.log(`[OK] Size: ${result.data.sizeKB} KB`);

  } catch (error) {
    console.error('[ERROR] PDF generation error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ error: 'Failed to generate PDF', details: error.message });
  }
});

// Error handling middleware for aborted requests
app.use((err, req, res, next) => {
  if (err.message && err.message.includes('aborted')) {
    console.log('[INFO] Request aborted by client');
    return res.status(400).end();
  }
  next(err);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[START] Backend server running on http://0.0.0.0:${PORT}`);
  console.log(`[NETWORK] Accessible at http://172.16.212.57:${PORT}`);
  console.log(`[LOCAL] Also available at http://localhost:${PORT}`);
});
