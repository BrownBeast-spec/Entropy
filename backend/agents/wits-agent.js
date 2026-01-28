// wits-agent.js
const WITSClient = require('../wits-client');

class WITSAgent {
  constructor() {
    this.client = new WITSClient();
  }

  // Basic drug to HS code mapping (HS6 level for pharmaceuticals)
  // Note: This is a simplified mapping - in production you'd want a more comprehensive database
  getHSCodeForDrug(drugName) {
    const drugHSMap = {
      // Common pharmaceuticals HS codes (Chapter 30)
      'aspirin': '300490',      // Medicaments, other
      'ibuprofen': '300490',
      'acetaminophen': '300490',
      'paracetamol': '300490',
      'amoxicillin': '300410',  // Antibiotics
      'penicillin': '300410',
      'insulin': '300431',     // Hormones
      'vaccines': '300220',    // Vaccines
      'antibiotics': '300410',
      'analgesics': '300490',
      'antipyretics': '300490',
      'antidepressants': '300490',
      'antihistamines': '300490',
      'corticosteroids': '300432', // Steroids
      'contraceptives': '300660',  // Contraceptives
      'vitamins': '300450',     // Vitamins
      'antivirals': '300490',
      'antifungals': '300420',
      'antimalarials': '300490',
      // Generic pharmaceutical preparations
      'tablets': '300490',
      'capsules': '300490',
      'syrups': '300490',
      'injections': '300490'
    };

    const lowerDrug = drugName.toLowerCase();

    // Direct match
    if (drugHSMap[lowerDrug]) {
      return drugHSMap[lowerDrug];
    }

    // Partial match for drug classes
    for (const [key, code] of Object.entries(drugHSMap)) {
      if (lowerDrug.includes(key) || key.includes(lowerDrug)) {
        return code;
      }
    }

    // Default to general pharmaceuticals
    return '300490';
  }

  // Extract country information from query
  extractCountryInfo(query) {
    const countries = [];
    const lowerQuery = query.toLowerCase();

    // Common country names and codes
    const countryPatterns = [
      /\b(usa|united states|america)\b/gi,
      /\b(china|china's)\b/gi,
      /\b(india|india's)\b/gi,
      /\b(japan|japan's)\b/gi,
      /\b(germany|german)\b/gi,
      /\b(uk|united kingdom|britain)\b/gi,
      /\b(france|french)\b/gi,
      /\b(canada|canadian)\b/gi,
      /\b(brazil|brazilian)\b/gi,
      /\b(mexico|mexican)\b/gi,
      /\b(australia|australian)\b/gi,
      /\b(russia|russian)\b/gi
    ];

    countryPatterns.forEach(pattern => {
      const matches = lowerQuery.match(pattern);
      if (matches) {
        matches.forEach(match => countries.push(match));
      }
    });

    // If no specific countries mentioned, default to global/world
    if (countries.length === 0) {
      return {
        countries: ['world'],
        isGlobal: true
      };
    }

    return {
      countries: [...new Set(countries)], // Remove duplicates
      isGlobal: false
    };
  }

  async searchTradeData(query, options = {}) {
    console.log(`[WITS] Searching trade data for: ${query}`);

    try {
      const countryInfo = this.extractCountryInfo(query);
      const hsCode = this.getHSCodeForDrug(query);

      console.log(`[WITS] Using HS code: ${hsCode}, Countries: ${countryInfo.countries.join(', ')}`);

      const results = [];

      // For each country mentioned, get trade data
      for (const country of countryInfo.countries) {
        try {
          const countryCode = this.client.getCountryCode(country);
          const iso3Code = this.client.getISO3Code(country);

          // Get tariff data
          const tariffData = await this.client.getTariffs({
            reporter: countryCode,
            partner: '000', // World
            product: hsCode,
            year: options.year || '2020',
            dataType: 'reported'
          });

          // Get trade indicators (import value)
          const tradeData = await this.client.getTradeIndicator({
            reporter: iso3Code,
            partner: '999', // Not applicable
            product: '999999', // Not applicable
            year: options.year || '2020',
            indicator: 'MPRT-TRD-VL' // Import value
          });

          const processedData = this.processTradeData(country, tariffData, tradeData, hsCode);
          results.push(processedData);

        } catch (error) {
          console.log(`[WITS] Error for country ${country}: ${error.message}`);
          // Continue with other countries
        }
      }

      // If no specific countries and no results, try global data
      if (results.length === 0 && countryInfo.isGlobal) {
        try {
          const tariffData = await this.client.getTariffs({
            reporter: '000', // World
            partner: '000', // World
            product: hsCode,
            year: options.year || '2020'
          });

          const processedData = this.processTradeData('Global', tariffData, null, hsCode);
          results.push(processedData);
        } catch (error) {
          console.log(`[WITS] Error getting global data: ${error.message}`);
        }
      }

      const tradeSummary = {
        query: query,
        searchType: 'trade_market_data',
        hsCode: hsCode,
        countriesAnalyzed: countryInfo.countries,
        totalResults: results.length,
        results: results,
        timestamp: new Date().toISOString(),
        dataSource: 'WITS World Bank'
      };

      console.log(`[WITS] Found ${results.length} trade/market data results`);

      return tradeSummary;

    } catch (error) {
      console.log(`[WITS] Error: ${error.message}`);
      throw error;
    }
  }

  processTradeData(country, tariffData, tradeData, hsCode) {
    const result = {
      country: country,
      hsCode: hsCode,
      tariffData: null,
      tradeData: null,
      summary: {}
    };

    // Process tariff data
    if (tariffData && tariffData.dataSets && tariffData.dataSets.length > 0) {
      const dataset = tariffData.dataSets[0];
      if (dataset.series && Object.keys(dataset.series).length > 0) {
        // Extract tariff information
        const seriesKey = Object.keys(dataset.series)[0];
        const series = dataset.series[seriesKey];
        const observations = series.observations || {};

        // Get the most recent observation
        const obsKeys = Object.keys(observations).sort().reverse();
        if (obsKeys.length > 0) {
          const latestObs = observations[obsKeys[0]];
          result.tariffData = {
            simpleAverageTariff: latestObs[0] || null, // Usually index 0 has the value
            observations: observations
          };

          result.summary.tariffRate = latestObs[0] ? `${(latestObs[0] * 100).toFixed(2)}%` : 'N/A';
        }
      }
    }

    // Process trade data
    if (tradeData && tradeData.data && tradeData.data.length > 0) {
      const tradeRecord = tradeData.data[0];
      result.tradeData = tradeRecord;

      // Extract key trade indicators
      if (tradeRecord.MPRT_TRD_VL) {
        result.summary.importValue = `$${tradeRecord.MPRT_TRD_VL.toLocaleString()}`;
      }
      if (tradeRecord.XPRT_TRD_VL) {
        result.summary.exportValue = `$${tradeRecord.XPRT_TRD_VL.toLocaleString()}`;
      }
    }

    // Generate market insights
    result.summary.marketInsights = this.generateMarketInsights(result);

    return result;
  }

  generateMarketInsights(result) {
    const insights = [];

    if (result.summary.tariffRate && result.summary.tariffRate !== 'N/A') {
      const rate = parseFloat(result.summary.tariffRate);
      if (rate > 10) {
        insights.push('High tariff barriers may limit market access');
      } else if (rate < 5) {
        insights.push('Low tariff barriers suggest open market access');
      } else {
        insights.push('Moderate tariff levels for this product category');
      }
    }

    if (result.summary.importValue) {
      insights.push(`Significant import market value indicates demand for pharmaceutical products`);
    }

    if (insights.length === 0) {
      insights.push('Limited trade data available for analysis');
    }

    return insights;
  }

  // Test method to verify API connectivity
  async testConnection() {
    try {
      const result = await this.client.getTariffs({
        reporter: '840', // USA
        partner: '000', // World
        product: '300490', // Pharmaceuticals
        year: '2020'
      });
      return {
        success: true,
        message: 'WITS API connection successful',
        sampleData: result.meta || 'Sample data retrieved'
      };
    } catch (error) {
      return {
        success: false,
        message: `WITS API connection failed: ${error.message}`,
        error: error.message
      };
    }
  }
}

module.exports = WITSAgent;