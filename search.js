require('dotenv').config();
const Perplexity = require('@perplexity-ai/perplexity_ai');

const client = new Perplexity({
    apiKey: process.env.PERPLEXITY_API_KEY
});

async function basicSearch() {
    const search = await client.search.create({
        query: "latest AI developments 2024",
        maxResults: 5,
        maxTokensPerPage: 1024
    });

    console.log('Basic Search Results:');
    for (const result of search.results) {
        console.log(`${result.title}: ${result.url}`);
    }
}

async function regionalSearch() {
    const search = await client.search.create({
        query: "government policies on renewable energy",
        country: "US",
        maxResults: 5
    });

    console.log('\nRegional Search Results:');
    for (const result of search.results) {
        console.log(`${result.title}: ${result.url}`);
    }
}

async function domainFilteredSearch() {
    const search = await client.search.create({
        query: "climate change research",
        searchDomainFilter: [
            "science.org",
            "pnas.org",
            "cell.com"
        ],
        maxResults: 10
    });

    console.log('\nDomain Filtered Search Results:');
    for (const result of search.results) {
        console.log(`${result.title}: ${result.url}`);
        if (result.date) console.log(`Published: ${result.date}`);
        console.log("---");
    }
}

async function main() {
    try {
        await basicSearch();
        // Uncomment to try other search types:
        // await regionalSearch();
        // await domainFilteredSearch();
    } catch (error) {
        console.error('Error:', error.message);
    }
}

main();
