const axios = require("axios");

const OPENFDA_BASE_URL = "https://api.fda.gov/drug/label.json";

/**
 * STRICT OpenFDA search using:
 * 1. Exact generic name
 * 2. Exact brand name
 * 3. Active ingredient fallback
 * This prevents cross-drug warning poisoning.
 */
async function searchOpenFDAByDrugName(drugName) {
  const cleanName = drugName.trim().toLowerCase();

  const searchStrategies = [
    `openfda.generic_name.exact:"${cleanName}"`,
    `openfda.brand_name.exact:"${cleanName}"`,
    `active_ingredient:"${cleanName}"`
  ];

  for (const searchQuery of searchStrategies) {
    try {
      const response = await axios.get(OPENFDA_BASE_URL, {
        params: {
          search: searchQuery,
          limit: 3
        }
      });

      const results = response.data?.results || [];

      if (results.length > 0) {
        return sanitizeOpenFDAResults(results, cleanName);
      }
    } catch (err) {
      // Ignore 404 / no match errors and try next strategy
      if (err.response?.status !== 404) {
        console.error(`[OPENFDA] API Error for ${drugName}: ${err.message}`);
      }
    }
  }

  return [];
}

/**
 * ✅ Extract ONLY relevant safety fields
 * ✅ Remove unrelated labels
 * ✅ Deduplicate warnings
 */
function sanitizeOpenFDAResults(results, cleanName) {
  const warningsSet = new Set();
  const cleaned = [];

  for (const item of results) {
    const openfda = item.openfda || {};
    const ingredients = (item.active_ingredient || []).join(" ").toLowerCase();

    // 🚨 HARD FILTER: Ensure ingredient matches drug
    if (!ingredients.includes(cleanName)) continue;

    const warnings = [
      ...(item.boxed_warning || []),
      ...(item.warnings || [])
    ];

    const uniqueWarnings = warnings.filter(w => {
      const normalized = w.trim().toLowerCase();
      if (warningsSet.has(normalized)) return false;
      warningsSet.add(normalized);
      return true;
    });

    cleaned.push({
      set_id: item.set_id || null,
      effective_time: item.effective_time || null,
      brand_name: openfda.brand_name || [],
      generic_name: openfda.generic_name || [],
      manufacturer_name: openfda.manufacturer_name || [],
      route: openfda.route || [],
      substance_name: openfda.substance_name || [],
      active_ingredient: item.active_ingredient || [],
      boxed_warnings: uniqueWarnings
    });
  }

  return cleaned;
}

/**
 * ✅ LangGraph-compatible OpenFDA Node
 */
async function openfdaNode(state) {
  if (!state.analysis?.drugNames?.length) {
    return { openfdaResult: [] };
  }

  const results = [];

  for (const drugName of state.analysis.drugNames) {
    const fdaData = await searchOpenFDAByDrugName(drugName);

    results.push({
      drugName,
      matchCount: fdaData.length,
      labels: fdaData
    });
  }

  return {
    openfdaResult: results
  };
}

module.exports = {
  openfdaNode,
  searchOpenFDAByDrugName
};