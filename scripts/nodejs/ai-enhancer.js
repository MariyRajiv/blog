/**
 * AI Content Enhancer (Phase 2)
 * 
 * This script will:
 * 1. Fetch articles from the database
 * 2. Use Gemini API to enhance/summarize content
 * 3. Update articles with enhanced content
 * 
 * Environment Variables:
 *   GEMINI_API_KEY - Google Gemini API key
 *   API_BASE_URL - Laravel API base URL (default: http://localhost:8000)
 */

const https = require('https');
const http = require('http');

/**
 * Enhance article content using Gemini AI
 * @param {string} content - Original article content
 * @param {string} prompt - Enhancement prompt
 * @returns {Promise<string>} Enhanced content
 */
async function enhanceWithGemini(content, prompt) {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is not set');
    }

    // Placeholder for Phase 2 implementation
    // Will use Gemini API for content enhancement
    console.log('Enhancing content with Gemini AI...');
    
    return content;
}

/**
 * Fetch articles from the database
 * @param {string} source - Filter by source (optional)
 * @returns {Promise<Array>} List of articles
 */
async function fetchArticles(source = null) {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    let url = `${baseUrl}/api/articles?per_page=100`;
    
    if (source) {
        url += `&source=${source}`;
    }

    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const response = JSON.parse(data);
                    resolve(response.data || []);
                } catch (e) {
                    reject(new Error(`Failed to parse API response: ${e.message}`));
                }
            });
        }).on('error', (e) => {
            reject(new Error(`API request failed: ${e.message}`));
        });
    });
}

/**
 * Update article in database
 * @param {string} id - Article ID
 * @param {Object} data - Updated data
 * @returns {Promise<Object>} API response
 */
async function updateArticle(id, data) {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    
    return new Promise((resolve, reject) => {
        const url = new URL(`/api/articles/${id}`, baseUrl);
        
        const payload = JSON.stringify({
            ...data,
            is_updated: true
        });

        const options = {
            hostname: url.hostname,
            port: url.port || 80,
            path: url.pathname,
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': payload.length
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

        req.write(payload);
        req.end();
    });
}

/**
 * Generate summary using AI
 * @param {string} content - Article content
 * @returns {Promise<string>} Summary
 */
async function generateSummary(content) {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is not set');
    }

    // Placeholder for Phase 2 implementation
    console.log('Generating summary with Gemini AI...');
    
    return content.substring(0, 200) + '...';
}

/**
 * Main execution function
 * @param {Object} options - CLI options
 */
async function main(options = {}) {
    console.log('Starting AI content enhancer...');
    
    try {
        // Fetch articles
        const articles = await fetchArticles(options.source);
        console.log(`Found ${articles.length} articles to enhance`);
        
        let enhanced = 0;
        let errors = 0;
        
        for (const article of articles) {
            try {
                console.log(`Enhancing article: ${article.title}`);
                
                // Generate summary
                const summary = await generateSummary(article.content);
                
                // Update article with summary
                await updateArticle(article.id, {
                    content: summary
                });
                
                enhanced++;
            } catch (e) {
                console.error(`Failed to enhance article ${article.id}: ${e.message}`);
                errors++;
            }
        }
        
        console.log(`\nEnhancement completed!`);
        console.log(`  Enhanced: ${enhanced}`);
        console.log(`  Errors: ${errors}`);
        
    } catch (e) {
        console.error(`AI enhancer failed: ${e.message}`);
        process.exit(1);
    }
}

// CLI argument parsing
const args = process.argv.slice(2);
const options = {
    source: null
};

args.forEach(arg => {
    if (arg.startsWith('--source=')) {
        options.source = arg.split('=')[1];
    }
});

main(options);
