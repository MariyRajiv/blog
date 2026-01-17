/**
 * Google Scraper Module (Phase 2)
 * 
 * This script will:
 * 1. Use SerpAPI to search for relevant articles
 * 2. Scrape article content from Google search results
 * 3. Store results in the PostgreSQL database via Laravel API
 * 
 * Usage:
 *   node google-scraper.js "search query" --limit=10
 *   node google-scraper.js --topic=ai --pages=5
 * 
 * Environment Variables:
 *   SERPAPI_KEY - SerpAPI key for Google searches
 *   API_BASE_URL - Laravel API base URL (default: http://localhost:8000)
 */

const https = require('https');
const http = require('http');

/**
 * Search Google using SerpAPI
 * @param {string} query - Search query
 * @param {number} numResults - Number of results to retrieve
 * @returns {Promise<Object>} Search results
 */
async function searchGoogle(query, numResults = 10) {
    const apiKey = process.env.SERPAPI_KEY;
    
    if (!apiKey) {
        throw new Error('SERPAPI_KEY environment variable is not set');
    }

    const params = new URLSearchParams({
        engine: 'google',
        q: query,
        api_key: apiKey,
        num: numResults.toString()
    });

    return new Promise((resolve, reject) => {
        const url = `https://serpapi.com/search?${params.toString()}`;
        
        https.get(url, (res) => {
            let data = '';
            
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const results = JSON.parse(data);
                    resolve(results);
                } catch (e) {
                    reject(new Error(`Failed to parse SerpAPI response: ${e.message}`));
                }
            });
        }).on('error', (e) => {
            reject(new Error(`SerpAPI request failed: ${e.message}`));
        });
    });
}

/**
 * Scrape article content from a URL
 * @param {string} url - Article URL to scrape
 * @returns {Promise<Object>} Scraped content
 */
async function scrapeArticle(url) {
    // Placeholder for Phase 2 implementation
    // Will use puppeteer or similar for full content extraction
    console.log(`Scraping: ${url}`);
    
    return {
        url,
        title: null,
        content: null,
        author: null,
        publishedAt: null
    };
}

/**
 * Store article in database via Laravel API
 * @param {Object} article - Article data
 * @returns {Promise<Object>} API response
 */
async function storeArticle(article) {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            title: article.title,
            content: article.content,
            url: article.url,
            source: 'google',
            author: article.author,
            published_at: article.publishedAt
        });

        const url = new URL('/api/articles', baseUrl);
        
        const options = {
            hostname: url.hostname,
            port: url.port || 80,
            path: url.pathname,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let responseData = '';
            
            res.on('data', chunk => responseData += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(responseData));
                } catch (e) {
                    reject(new Error(`Failed to parse API response: ${e.message}`));
                }
            });
        });

        req.on('error', (e) => {
            reject(new Error(`API request failed: ${e.message}`));
        });

        req.write(data);
        req.end();
    });
}

/**
 * Main execution function
 * @param {string} query - Search query
 * @param {Object} options - CLI options
 */
async function main(query, options = {}) {
    console.log(`Starting Google scraper for query: "${query}"`);
    
    try {
        // Search Google
        const searchResults = await searchGoogle(query, options.limit || 10);
        console.log(`Found ${searchResults.organic_results?.length || 0} results`);
        
        // Scrape each article
        const articles = [];
        for (const result of searchResults.organic_results || []) {
            try {
                const article = await scrapeArticle(result.link);
                articles.push(article);
            } catch (e) {
                console.error(`Failed to scrape ${result.link}: ${e.message}`);
            }
        }
        
        // Store in database
        console.log(`Storing ${articles.length} articles in database...`);
        for (const article of articles) {
            try {
                await storeArticle(article);
            } catch (e) {
                console.error(`Failed to store article: ${e.message}`);
            }
        }
        
        console.log('Google scraping completed!');
    } catch (e) {
        console.error(`Google scraper failed: ${e.message}`);
        process.exit(1);
    }
}

// CLI argument parsing
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log('Usage: node google-scraper.js "search query" [options]');
    console.log('Options:');
    console.log('  --limit=N    Number of results (default: 10)');
    console.log('  --topic=XYZ  Alternative: search topic');
    process.exit(0);
}

const query = args[0];
const options = {
    limit: 10,
    topic: null
};

args.slice(1).forEach(arg => {
    if (arg.startsWith('--limit=')) {
        options.limit = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--topic=')) {
        options.topic = arg.split('=')[1];
    }
});

main(query, options);
