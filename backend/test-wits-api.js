// test-wits-api.js
const axios = require('axios');
const WITSClient = require('./wits-client');

const WITS_TARIFF_BASE = "https://wits.worldbank.org/API/V1/SDMX/V21/datasource/TRN";
const WITS_TRADE_BASE = "https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade";

async function testWITSAPI() {
  console.log('🧪 Testing WITS API directly...\n');

  const client = new WITSClient();

  // Test 1: Basic tariff query
  console.log('📊 Test 1: Basic Tariff Query (USA pharmaceuticals)');
  try {
    const tariffResult = await client.getTariffs({
      reporter: '840', // USA
      partner: '000',  // World
      product: '300490', // Pharmaceuticals
      year: '2020'
    });
    console.log('✅ Tariff API Success');
    console.log('   Data structure:', Object.keys(tariffResult));
    if (tariffResult.dataSets && tariffResult.dataSets.length > 0) {
      console.log('   Has dataSets:', tariffResult.dataSets.length);
    }
  } catch (error) {
    console.log('❌ Tariff API Failed:', error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Test 2: Trade indicator query
  console.log('📈 Test 2: Trade Indicator Query (USA imports)');
  try {
    const tradeResult = await client.getTradeIndicator({
      reporter: 'usa',
      partner: 'wld',
      product: '999999',
      year: '2020',
      indicator: 'MPRT-TRD-VL'
    });
    console.log('✅ Trade API Success');
    console.log('   Data structure:', Object.keys(tradeResult));
    if (tradeResult.data && tradeResult.data.length > 0) {
      console.log('   Has data records:', tradeResult.data.length);
    }
  } catch (error) {
    console.log('❌ Trade API Failed:', error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Test 3: Check country code mappings
  console.log('🌍 Test 3: Country Code Mappings');
  const testCountries = ['usa', 'china', 'india', 'world'];
  testCountries.forEach(country => {
    const code = client.getCountryCode(country);
    const iso3 = client.getISO3Code(country);
    console.log(`   ${country} → Code: ${code}, ISO3: ${iso3}`);
  });

  console.log('\n' + '='.repeat(50) + '\n');

  // Test 4: Test actual URLs being generated
  console.log('🔗 Test 4: URL Generation Check');
  const tariffUrl = `${WITS_TARIFF_BASE}/reporter/840/partner/000/product/300490/year/2020/datatype/reported?format=JSON`;
  const tradeUrl = `${WITS_TRADE_BASE}/reporter/usa/year/2020/partner/wld/product/999999/indicator/MPRT-TRD-VL?format=JSON`;

  console.log('   Tariff URL:', tariffUrl);
  console.log('   Trade URL:', tradeUrl);

  // Test actual HTTP calls to these URLs
  console.log('\n🌐 Test 5: Direct URL Testing');
  const axios = require('axios');

  try {
    console.log('   Testing Tariff URL...');
    const tariffResponse = await axios.get(tariffUrl);
    console.log('   ✅ Tariff URL works, Status:', tariffResponse.status);
  } catch (error) {
    console.log('   ❌ Tariff URL failed:', error.response?.status, error.message);
  }

  try {
    console.log('   Testing Trade URL...');
    const tradeResponse = await axios.get(tradeUrl);
    console.log('   ✅ Trade URL works, Status:', tradeResponse.status);
  } catch (error) {
    console.log('   ❌ Trade URL failed:', error.response?.status, error.message);
  }

  console.log('\n🎯 WITS API Testing Complete!');
}

// Run the test
testWITSAPI().catch(console.error);