#!/usr/bin/env node

/**
 * DrugBank Database Initialization Script
 * 
 * This script parses the full_database.xml file and populates
 * the SQLite database with drug information.
 * 
 * Usage: node init-drugbank.js [--force]
 *        --force: Force re-initialization even if database exists
 */

const DrugBankParser = require('./drugbank-parser');
const DrugBankDatabase = require('./drugbank-db');
const path = require('path');
const fs = require('fs');

const forceInit = process.argv.includes('--force');

async function initializeDatabase() {
  console.log('='.repeat(80));
  console.log('DrugBank Database Initialization');
  console.log('='.repeat(80));
  console.log('');

  const xmlPath = path.join(__dirname, 'full_database.xml');
  const dbPath = path.join(__dirname, 'drugbank.db');

  // Check if XML file exists
  if (!fs.existsSync(xmlPath)) {
    console.error(`❌ ERROR: DrugBank XML file not found at: ${xmlPath}`);
    console.error('Please place the full_database.xml file in the backend directory.');
    process.exit(1);
  }

  const xmlStats = fs.statSync(xmlPath);
  console.log(`✓ Found DrugBank XML file (${(xmlStats.size / 1024 / 1024).toFixed(2)} MB)`);
  console.log('');

  // Initialize database
  const db = new DrugBankDatabase(dbPath);
  await db.initialize();

  // Check if database already has data
  const existingCount = await db.getDrugCount();
  
  if (existingCount > 0 && !forceInit) {
    console.log(`ℹ  Database already contains ${existingCount} drugs.`);
    console.log('Use --force flag to re-initialize the database.');
    console.log('');
    db.close();
    return;
  }

  if (existingCount > 0 && forceInit) {
    console.log(`⚠️  Force mode: Clearing existing ${existingCount} drugs...`);
    await db.run('DELETE FROM drugs');
    await db.run('DELETE FROM targets');
    await db.run('DELETE FROM interactions');
    await db.run('DELETE FROM categories');
    await db.run('DELETE FROM synonyms');
    await db.run('DELETE FROM pathways');
    await db.run('DELETE FROM food_interactions');
    await db.run('DELETE FROM patents');
    await db.run('DELETE FROM external_identifiers');
    await db.run('DELETE FROM drugs_fts');
    await db.run('DELETE FROM targets_fts');
    console.log('✓ Database cleared');
    console.log('');
  }

  // Parse XML and insert into database simultaneously
  console.log('Parsing DrugBank XML file and populating database...');
  console.log('This may take several minutes for large files.');
  console.log('');
  
  const parser = new DrugBankParser(xmlPath);
  let successCount = 0;
  let errorCount = 0;
  const startTime = Date.now();
  
  try {
    const result = await parser.parseXMLStream(async (drugData) => {
      try {
        await db.insertDrug(drugData);
        successCount++;
        
        // Progress update every 100 drugs
        if (successCount % 100 === 0) {
          const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
          process.stdout.write(`\r  Processed: ${successCount} drugs (${elapsed}s) - ${errorCount} errors`);
        }
      } catch (error) {
        errorCount++;
        if (errorCount <= 5) {
          console.error(`\nError inserting drug ${drugData?.name || 'unknown'}:`, error.message);
        }
      }
    });
    
    const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n\n✓ Processing completed in ${totalTime} seconds`);
    console.log(`✓ Successfully inserted ${successCount} drugs`);
    if (errorCount > 0) {
      console.log(`⚠️  ${errorCount} errors occurred during insertion`);
    }
    console.log('');
  } catch (error) {
    console.error('❌ Error parsing XML:', error.message);
    db.close();
    process.exit(1);
  }

  // Verify database
  const finalCount = await db.getDrugCount();
  console.log('Database Statistics:');
  console.log('-'.repeat(40));
  console.log(`  Total drugs:      ${finalCount}`);
  
  try {
    const targetCount = await db.get('SELECT COUNT(*) as count FROM targets');
    const interactionCount = await db.get('SELECT COUNT(*) as count FROM interactions');
    const categoryCount = await db.get('SELECT COUNT(*) as count FROM categories');
    const synonymCount = await db.get('SELECT COUNT(*) as count FROM synonyms');
    
    console.log(`  Total targets:    ${targetCount.count}`);
    console.log(`  Interactions:     ${interactionCount.count}`);
    console.log(`  Categories:       ${categoryCount.count}`);
    console.log(`  Synonyms:         ${synonymCount.count}`);
  } catch (error) {
    console.error('Error getting statistics:', error.message);
  }
  
  console.log('-'.repeat(40));
  console.log('');

  // Test search functionality
  console.log('Testing search functionality...');
  console.log('');
  
  const DrugBankSearch = require('./drugbank-search');
  const search = new DrugBankSearch(dbPath);
  
  try {
    // Test 1: Search by drug name
    console.log('Test 1: Searching for "aspirin"...');
    const aspirinResults = await search.searchDrugsByName('aspirin', 3);
    console.log(`  Found ${aspirinResults.length} results`);
    if (aspirinResults.length > 0) {
      console.log(`  ✓ ${aspirinResults[0].name} (${aspirinResults[0].drugbank_id})`);
    }
    console.log('');
    
    // Test 2: Search by indication
    console.log('Test 2: Searching for "diabetes" indication...');
    const diabetesResults = await search.searchByIndication('diabetes', 3);
    console.log(`  Found ${diabetesResults.length} results`);
    if (diabetesResults.length > 0) {
      console.log(`  ✓ ${diabetesResults[0].name} (${diabetesResults[0].drugbank_id})`);
    }
    console.log('');
    
    // Test 3: Search by mechanism
    console.log('Test 3: Searching for "inhibitor" mechanism...');
    const mechanismResults = await search.searchByMechanism('inhibitor', 3);
    console.log(`  Found ${mechanismResults.length} results`);
    if (mechanismResults.length > 0) {
      console.log(`  ✓ ${mechanismResults[0].name} (${mechanismResults[0].drugbank_id})`);
    }
    console.log('');
    
    // Test 4: Smart search
    console.log('Test 4: Smart search for "cancer treatment"...');
    const smartResults = await search.smartSearch('cancer treatment', 3);
    console.log(`  Found ${smartResults.results.length} results (search type: ${smartResults.search_type})`);
    if (smartResults.results.length > 0) {
      console.log(`  ✓ ${smartResults.results[0].name} (${smartResults.results[0].drugbank_id})`);
    }
    console.log('');
    
    console.log('✓ All search tests completed successfully');
    console.log('');
    
    search.close();
  } catch (error) {
    console.error('Error during search tests:', error.message);
  }

  db.close();

  console.log('='.repeat(80));
  console.log('✓ DrugBank database initialization complete!');
  console.log('='.repeat(80));
  console.log('');
  console.log('The DrugBank search is now integrated into your research platform.');
  console.log('Drug-related queries will automatically include DrugBank results.');
  console.log('');
}

// Run initialization
initializeDatabase().catch(error => {
  console.error('Fatal error during initialization:', error);
  process.exit(1);
});
