// wits-client.js
const axios = require('axios');

const WITS_TARIFF_BASE = "https://wits.worldbank.org/API/V1/SDMX/V21/datasource/TRN";
const WITS_TRADE_BASE = "https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade";

class WITSClient {
  constructor() {
    // No API key needed for WITS public endpoints
  }

  async getTariffs(options = {}) {
    const {
      reporter,
      partner = "000",   // World by default
      product = "ALL",   // All products by default
      year,
      dataType = "reported"
    } = options;

    if (!reporter || !year) {
      throw new Error('Reporter and year are required parameters');
    }

    const url = `${WITS_TARIFF_BASE}/reporter/${reporter}/partner/${partner}/product/${product}/year/${year}/datatype/${dataType}?format=JSON`;

    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new Error(`WITS tariff error ${error.response?.status || 'unknown'}: ${error.message}`);
    }
  }

  async getTradeIndicator(options = {}) {
    const {
      reporter,
      partner = "999",   // Not applicable by default
      product = "999999", // Not applicable by default
      year,
      indicator = "MPRT-TRD-VL" // Import value by default
    } = options;

    if (!reporter || !year) {
      throw new Error('Reporter and year are required parameters');
    }

    const url = `${WITS_TRADE_BASE}/reporter/${reporter}/year/${year}/partner/${partner}/product/${product}/indicator/${indicator}?format=JSON`;

    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new Error(`WITS trade error ${error.response?.status || 'unknown'}: ${error.message}`);
    }
  }

  // Helper: Get country code mappings
  getCountryCode(countryName) {
    const countryMap = {
      'united states': '840',
      'usa': '840',
      'us': '840',
      'america': '840',
      'china': '156',
      'india': '356',
      'japan': '392',
      'germany': '276',
      'uk': '826',
      'united kingdom': '826',
      'france': '250',
      'italy': '380',
      'canada': '124',
      'brazil': '076',
      'mexico': '484',
      'south korea': '410',
      'australia': '036',
      'russia': '643',
      'world': '000',
      'wld': '000',
      'global': '000'
    };

    const lowerName = countryName.toLowerCase();
    return countryMap[lowerName] || '000'; // Default to world
  }

  // Helper: Get ISO3 codes for trade indicators
  getISO3Code(countryName) {
    const iso3Map = {
      'united states': 'usa',
      'usa': 'usa',
      'us': 'usa',
      'america': 'usa',
      'china': 'chn',
      'india': 'ind',
      'japan': 'jpn',
      'germany': 'deu',
      'uk': 'gbr',
      'united kingdom': 'gbr',
      'france': 'fra',
      'italy': 'ita',
      'canada': 'can',
      'brazil': 'bra',
      'mexico': 'mex',
      'south korea': 'kor',
      'australia': 'aus',
      'russia': 'rus',
      'world': 'wld',
      'wld': 'wld',
      'global': 'wld'
    };

    const lowerName = countryName.toLowerCase();
    return iso3Map[lowerName] || 'wld'; // Default to world
  }
}

module.exports = WITSClient;