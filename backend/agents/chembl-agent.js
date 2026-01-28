/**
 * ChEMBL Agent for Drug Repurposing Pipeline
 * Implements the ChEMBL subgraph nodes for LangGraph workflow
 */

const axios = require('axios');

// ChEMBL base URL
const CHEMBL_BASE_URL = 'https://www.ebi.ac.uk/chembl/api/data';

// Helper function to build query filters
function buildFilters(filters) {
  const params = [];
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null) {
      params.push(`${key}=${encodeURIComponent(value)}`);
    }
  }
  return params.length > 0 ? '?' + params.join('&') : '';
}

// Search for drugs by name
async function searchDrugByName(drugName) {
  console.log(`[CHEMBL-SEARCH] Searching for drug: ${drugName}`);

  try {
    const response = await axios.get(
      `${CHEMBL_BASE_URL}/molecule.json`,
      {
        params: {
          format: "json",
          pref_name__icontains: drugName,
          limit: 5
        }
      }
    );

    const drugs = response.data.molecules || [];

    // Format the results to match our drug structure
    const formattedDrugs = drugs.map(mol => ({
      molecule_chembl_id: mol.molecule_chembl_id,
      pref_name: mol.pref_name,
      max_phase: mol.max_phase,
      properties: mol.molecule_properties ? {
        mw: mol.molecule_properties.full_mwt,
        alogp: mol.molecule_properties.alogp,
        num_ro5_violations: mol.molecule_properties.num_ro5_violations
      } : null,
      atc_codes: mol.atc_classifications || []
    }));

    console.log(`[CHEMBL-SEARCH] Found ${formattedDrugs.length} drugs matching "${drugName}"`);
    return formattedDrugs;

  } catch (error) {
    console.error(`[CHEMBL-SEARCH] Error searching for ${drugName}: ${error.message}`);
    return [];
  }
}

// Node 1: DrugCandidateSelector
async function drugCandidateSelector(config = {}) {
  console.log('[CHEMBL-DRUG-SELECTOR] Starting drug candidate selection');

  const {
    max_phase = 4,
    num_ro5_violations = 0,
    full_mwt_range = [200, 500],
    limit = 20,
    offset = 0
  } = config;

  const filters = {
    max_phase,
    'molecule_properties__num_ro5_violations': num_ro5_violations,
    'molecule_properties__full_mwt__range': full_mwt_range.join(','),
    limit,
    offset,
    format: 'json'
  };

  const url = `${CHEMBL_BASE_URL}/molecule${buildFilters(filters)}`;
  console.log(`[CHEMBL-DRUG-SELECTOR] Fetching: ${url}`);

  try {
    const response = await axios.get(url);
    const data = response.data;

    const drugList = data.molecules.map(mol => ({
      molecule_chembl_id: mol.molecule_chembl_id,
      pref_name: mol.pref_name,
      max_phase: mol.max_phase,
      properties: mol.molecule_properties ? {
        mw: mol.molecule_properties.full_mwt,
        alogp: mol.molecule_properties.alogp,
        num_ro5_violations: mol.molecule_properties.num_ro5_violations
      } : null,
      atc_codes: mol.atc_classifications || []
    }));

    const result = {
      drugs: drugList,
      pagination: {
        total_count: data.page_meta.total_count,
        limit: data.page_meta.limit,
        offset: data.page_meta.offset,
        next: data.page_meta.next
      },
      timestamp: new Date().toISOString()
    };

    console.log(`[CHEMBL-DRUG-SELECTOR] Found ${drugList.length} drug candidates`);
    return result;

  } catch (error) {
    console.error(`[CHEMBL-DRUG-SELECTOR] Error: ${error.message}`);
    throw error;
  }
}

// Node 2: MechanismAndIndicationFetcher
async function mechanismAndIndicationFetcher(drugList) {
  console.log('[CHEMBL-MECHANISM] Fetching mechanisms and indications');

  const enrichedDrugs = [];

  for (const drug of drugList) {
    console.log(`[CHEMBL-MECHANISM] Processing ${drug.molecule_chembl_id}`);

    try {
      // Fetch mechanisms
      const mechResponse = await axios.get(
        `${CHEMBL_BASE_URL}/mechanism.json`,
        { params: { molecule_chembl_id: drug.molecule_chembl_id } }
      );
      const mechanisms = mechResponse.data.mechanisms || [];

      // Fetch indications
      const indResponse = await axios.get(
        `${CHEMBL_BASE_URL}/drug_indication.json`,
        { params: { drug_chembl_id: drug.molecule_chembl_id } }
      );
      const indications = indResponse.data.drug_indications || [];

      const enrichedDrug = {
        ...drug,
        mechanisms: mechanisms.map(m => ({
          target_chembl_id: m.target_chembl_id,
          action_type: m.action_type,
          mechanism_of_action: m.mechanism_of_action,
          mechanism_comment: m.mechanism_comment
        })),
        indications: indications.map(i => ({
          indication: i.mesh_heading || i.efo_term || i.indication,
          disease_area: i.disease_area,
          max_phase_for_indication: i.max_phase_for_indication,
          references: i.references || []
        }))
      };

      enrichedDrugs.push(enrichedDrug);

      // Small delay to be respectful to the API
      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (error) {
      console.error(`[CHEMBL-MECHANISM] Error for ${drug.molecule_chembl_id}: ${error.message}`);
      enrichedDrugs.push({
        ...drug,
        mechanisms: [],
        indications: [],
        error: error.message
      });
    }
  }

  console.log(`[CHEMBL-MECHANISM] Enriched ${enrichedDrugs.length} drugs`);
  return enrichedDrugs;
}

// Node 3: TargetAndActivityFetcher
async function targetAndActivityFetcher(enrichedDrugs) {
  console.log('[CHEMBL-TARGET] Fetching targets and activities');

  const drugsWithTargets = [];

  for (const drug of enrichedDrugs) {
    console.log(`[CHEMBL-TARGET] Processing ${drug.molecule_chembl_id}`);

    const targetIds = [...new Set(drug.mechanisms.map(m => m.target_chembl_id).filter(id => id))];

    if (targetIds.length === 0) {
      drugsWithTargets.push({
        ...drug,
        targets: []
      });
      continue;
    }

    const targets = [];

    for (const targetId of targetIds) {
      try {
        // Fetch target info
        const targetResponse = await axios.get(
          `${CHEMBL_BASE_URL}/target/${targetId}.json`
        );
        const targetData = targetResponse.data;

        // Fetch protein classification
        const classResponse = await axios.get(
          `${CHEMBL_BASE_URL}/protein_classification.json`,
          { params: { target_chembl_id: targetId } }
        );
        const classifications = classResponse.data.protein_classifications || [];

        // Fetch assays for this target
        const assayResponse = await axios.get(
          `${CHEMBL_BASE_URL}/assay.json`,
          { params: { target_chembl_id: targetId, assay_type: 'B', limit: 10 } }
        );
        const assays = assayResponse.data.assays || [];

        // Fetch activities for this drug-target pair
        const activityResponse = await axios.get(
          `${CHEMBL_BASE_URL}/activity.json`,
          { params: { molecule_chembl_id: drug.molecule_chembl_id, target_chembl_id: targetId, pchembl__gte: 5, limit: 20 } }
        );
        const activities = activityResponse.data.activities || [];

        const target = {
          target_chembl_id: targetId,
          pref_name: targetData.pref_name,
          organism: targetData.organism,
          target_type: targetData.target_type,
          classifications: classifications.map(c => ({
            l1: c.l1,
            l2: c.l2,
            l3: c.l3
          })),
          assays: assays.map(a => ({
            assay_chembl_id: a.assay_chembl_id,
            description: a.description,
            assay_type: a.assay_type,
            confidence_score: a.confidence_score
          })),
          activities: activities.map(a => ({
            activity_id: a.activity_id,
            standard_type: a.standard_type,
            standard_value: a.standard_value,
            standard_units: a.standard_units,
            pchembl_value: a.pchembl_value,
            assay_chembl_id: a.assay_chembl_id
          }))
        };

        targets.push(target);

        // Small delay
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`[CHEMBL-TARGET] Error for target ${targetId}: ${error.message}`);
      }
    }

    drugsWithTargets.push({
      ...drug,
      targets: targets
    });
  }

  console.log(`[CHEMBL-TARGET] Processed ${drugsWithTargets.length} drugs with targets`);
  return drugsWithTargets;
}

// Helper function to fetch warning content from reference URLs
async function fetchWarningContent(refs) {
  if (!refs || !Array.isArray(refs)) return null;

  for (const ref of refs) {
    if (ref.ref_type === 'DailyMed' && ref.ref_url) {
      try {
        console.log(`[CHEMBL-SAFETY] Fetching warning content from: ${ref.ref_url}`);
        const response = await axios.get(ref.ref_url, {
          timeout: 10000, // 10 second timeout
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; Entropy-ChEMBL-Agent/1.0)'
          }
        });

        // Extract warning sections from DailyMed HTML
        const html = response.data;
        const warningContent = extractWarningsFromDailyMed(html);

        if (warningContent) {
          return warningContent;
        }

        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 200));

      } catch (error) {
        console.warn(`[CHEMBL-SAFETY] Failed to fetch from ${ref.ref_url}: ${error.message}`);
      }
    }
  }

  return null;
}

// Helper function to extract warning content from DailyMed HTML
function extractWarningsFromDailyMed(html) {
  try {
    // Look for common warning section patterns in DailyMed
    const warningPatterns = [
      /<h3[^>]*>WARNINGS[^<]*<\/h3>(.*?)(?=<h3|$)/is,
      /<h2[^>]*>WARNINGS[^<]*<\/h2>(.*?)(?=<h2|$)/is,
      /<div[^>]*class="[^"]*warning[^"]*"[^>]*>(.*?)<\/div>/is,
      /<p[^>]*>WARNING:(.*?)<\/p>/is,
      /BLACK BOX WARNING(.*?)(?=<\/|$)/is
    ];

    for (const pattern of warningPatterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        // Clean up HTML tags and extra whitespace
        let content = match[1]
          .replace(/<[^>]*>/g, ' ') // Remove HTML tags
          .replace(/\s+/g, ' ') // Normalize whitespace
          .trim();

        if (content.length > 50) { // Only return if we got substantial content
          return content;
        }
      }
    }

    // Fallback: look for any content in sections that might contain warnings
    const fallbackPatterns = [
      /CONTRAINDICATIONS(.*?)(?=PRECAUTIONS|$)/is,
      /ADVERSE REACTIONS(.*?)(?=DRUG INTERACTIONS|$)/is
    ];

    for (const pattern of fallbackPatterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        let content = match[1]
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (content.length > 50) {
          return `Related safety information: ${content}`;
        }
      }
    }

  } catch (error) {
    console.warn(`[CHEMBL-SAFETY] Error parsing DailyMed HTML: ${error.message}`);
  }

  return null;
}

// Node 4: SafetyAnnotator
async function safetyAnnotator(drugsWithTargets) {
  console.log('[CHEMBL-SAFETY] Annotating safety information');

  const annotatedDrugs = [];

  for (const drug of drugsWithTargets) {
    console.log(`[CHEMBL-SAFETY] Processing ${drug.molecule_chembl_id}`);

    try {
      // Fetch drug warnings
      const warningResponse = await axios.get(
        `${CHEMBL_BASE_URL}/drug_warning.json`,
        { params: { drug_chembl_id: drug.molecule_chembl_id } }
      );
      const warnings = warningResponse.data.drug_warnings || [];

      // Fetch structural alerts
      const alertResponse = await axios.get(
        `${CHEMBL_BASE_URL}/compound_structural_alert.json`,
        { params: { molecule_chembl_id: drug.molecule_chembl_id } }
      );
      const alerts = alertResponse.data.compound_structural_alerts || [];

      // Process warnings and fetch content from URLs if needed
      const processedWarnings = [];
      for (const warning of warnings) {
        let warningDesc = warning.warning_description;

        // If no description but we have refs, try to fetch from URLs
        if (!warningDesc && warning.warning_refs && warning.warning_refs.length > 0) {
          warningDesc = await fetchWarningContent(warning.warning_refs);
        }

        processedWarnings.push({
          warning_type: warning.warning_type,
          warning_description: warningDesc,
          warning_refs: warning.warning_refs
        });
      }

      // Determine risk tier
      let riskTier = 'low';
      if (processedWarnings.some(w => w.warning_type === 'Black Box Warning')) {
        riskTier = 'high';
      } else if (processedWarnings.length > 0 || alerts.length > 2) {
        riskTier = 'medium';
      }

      const safetyProfile = {
        warnings: processedWarnings,
        structural_alerts: alerts.map(a => ({
          alert_name: a.alert_name,
          smarts: a.smarts,
          set_name: a.set_name
        })),
        risk_tier: riskTier,
        alert_count: alerts.length,
        warning_count: warnings.length
      };

      annotatedDrugs.push({
        ...drug,
        safety: safetyProfile
      });

    } catch (error) {
      console.error(`[CHEMBL-SAFETY] Error for ${drug.molecule_chembl_id}: ${error.message}`);
      annotatedDrugs.push({
        ...drug,
        safety: {
          warnings: [],
          structural_alerts: [],
          risk_tier: 'unknown',
          error: error.message
        }
      });
    }
  }

  console.log(`[CHEMBL-SAFETY] Annotated ${annotatedDrugs.length} drugs`);
  return annotatedDrugs;
}

// Node 5: Aggregator
function aggregator(annotatedDrugs) {
  console.log('[CHEMBL-AGGREGATE] Aggregating final results');

  const aggregated = annotatedDrugs.map(drug => ({
    chembl_id: drug.molecule_chembl_id,
    name: drug.pref_name,
    phase: drug.max_phase,
    properties: drug.properties,
    on_label_indications: drug.indications,
    mechanisms: drug.mechanisms,
    targets: drug.targets.map(t => ({
      target_chembl_id: t.target_chembl_id,
      name: t.pref_name,
      organism: t.organism,
      class: t.classifications.length > 0 ? [t.classifications[0].l1, t.classifications[0].l2].filter(Boolean) : [],
      best_pchembl: t.activities.length > 0 ? Math.max(...t.activities.map(a => a.pchembl_value || 0)) : null,
      potencies: t.activities.map(a => ({
        type: a.standard_type,
        value: a.standard_value,
        units: a.standard_units,
        pchembl: a.pchembl_value
      })),
      assay_evidence_count: t.activities.length
    })),
    safety: drug.safety
  }));

  console.log(`[CHEMBL-AGGREGATE] Aggregated ${aggregated.length} drug profiles`);
  return {
    drugs: aggregated,
    total_count: aggregated.length,
    timestamp: new Date().toISOString(),
    summary: `Found ${aggregated.length} drug candidates with complete ChEMBL profiles`
  };
}

module.exports = {
  drugCandidateSelector,
  mechanismAndIndicationFetcher,
  targetAndActivityFetcher,
  safetyAnnotator,
  aggregator,
  searchDrugByName
};