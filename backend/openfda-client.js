// openfdaClient.js
const axios = require('axios');

const OPEN_FDA_BASE = "https://api.fda.gov/drug/drugsfda.json";

class OpenFDAClient {
  constructor(apiKey = null) {
    this.apiKey = apiKey;
  }

  async queryDrugsFda(opts = {}) {
    const params = new URLSearchParams();

    if (opts.search) params.set("search", opts.search);
    if (opts.limit) params.set("limit", String(opts.limit));
    if (opts.skip) params.set("skip", String(opts.skip));
    if (this.apiKey) params.set("api_key", this.apiKey);

    const url = `${OPEN_FDA_BASE}?${params.toString()}`;

    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new Error(`openFDA error ${error.response?.status || 'unknown'}: ${error.message}`);
    }
  }

  // Helper methods for common regulatory queries
  async searchByDrugName(drugName, limit = 10) {
    return this.queryDrugsFda({
      search: `products.active_ingredients.name:"${drugName}"`,
      limit: limit
    });
  }

  async searchDiscontinuedProducts(drugName, limit = 50) {
    return this.queryDrugsFda({
      search: `products.active_ingredients.name:"${drugName}" AND products.marketing_status:"Discontinued"`,
      limit: limit
    });
  }

  async searchByApplicationNumber(appNumber, limit = 50) {
    return this.queryDrugsFda({
      search: `applications.number:"${appNumber}"`,
      limit: limit
    });
  }

  async searchActiveProducts(drugName, limit = 10) {
    return this.queryDrugsFda({
      search: `products.active_ingredients.name:"${drugName}" AND products.marketing_status:"Prescription"`,
      limit: limit
    });
  }
}

module.exports = OpenFDAClient;