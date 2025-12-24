import 'dotenv/config';
import serpApiService from './services/serpapi.service.js';
import scraperService from './services/scraper.service.js';
import geminiService from './services/gemini.service.js';
import publisherService from './services/publisher.service.js';

/**
 * Main enrichment script
 * Fetches latest article, searches for related content, rewrites with Gemini, and publishes
 */
async function enrichLatestArticle() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║       Blog Content Enrichment Pipeline                     ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  try {
    // Step 1: Check API health
    console.log('Step 1: Checking API connection...');
    const isHealthy = await publisherService.checkHealth();
    if (!isHealthy) {
      throw new Error('Laravel API is not accessible. Please ensure the server is running.');
    }
    console.log('✅ API connection successful\n');

    // Step 2: Get the latest article
    console.log('Step 2: Fetching latest article...');
    const article = await publisherService.getLatestArticle();
    if (!article) {
      console.log('⚠️ No articles found. Please run scraping first.');
      return;
    }

    if (article.is_enriched) {
      console.log(`⚠️ Article "${article.title}" is already enriched.`);
      console.log('💡 Use --enrich-pending to enrich non-enriched articles.');
      return;
    }

    console.log(`📄 Article: ${article.title}`);
    console.log(`   ID: ${article.id}`);
    console.log(`   Enriched: ${article.is_enriched ? 'Yes' : 'No'}\n`);

    // Step 3: Search for related articles
    console.log('Step 3: Searching for related articles...');
    const searchResults = await serpApiService.searchRelatedArticles(
      article.title,
      article.excerpt
    );

    if (searchResults.length === 0) {
      console.log('⚠️ No related articles found. Skipping enrichment.');
      return;
    }

    console.log(`\nSearch results:`);
    searchResults.forEach((result, index) => {
      console.log(`   ${index + 1}. ${result.title}`);
      console.log(`      ${result.link}\n`);
    });

    // Step 4: Scrape related articles
    console.log('Step 4: Scraping related articles...');
    const scrapedArticles = await scraperService.scrapeMultiple(searchResults);

    const validArticles = scrapedArticles.filter(a => a.content && a.content.length > 100);
    console.log(`✅ Successfully scraped ${validArticles.length} articles\n`);

    if (validArticles.length === 0) {
      console.log('⚠️ Could not extract content from any related articles. Skipping enrichment.');
      return;
    }

    // Step 5: Rewrite content with Gemini
    console.log('Step 5: Generating enriched content with Gemini AI...');
    const { enrichedContent, citations } = await geminiService.rewriteWithContext(
      article,
      validArticles
    );

    console.log(`✅ Generated enriched content (${enrichedContent.length} characters)`);
    console.log(`   Citations: ${citations.length}\n`);

    // Step 6: Publish enriched content
    console.log('Step 6: Publishing enriched content...');
    const updatedArticle = await publisherService.publishEnrichedContent(
      article.id,
      enrichedContent,
      citations
    );

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                 ENRICHMENT COMPLETE                        ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log(`\n✅ Article "${updatedArticle.title}" has been enriched!`);
    console.log(`   ID: ${updatedArticle.id}`);
    console.log(`   Citations: ${citations.length}`);
    console.log(`   Enriched at: ${updatedArticle.enriched_at}`);

  } catch (error) {
    console.error('\n❌ Enrichment failed:', error.message);
    process.exit(1);
  }
}

/**
 * Enrich all pending articles
 */
async function enrichAllPending() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║       Enriching All Pending Articles                       ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  try {
    // Check API health
    const isHealthy = await publisherService.checkHealth();
    if (!isHealthy) {
      throw new Error('Laravel API is not accessible.');
    }

    // Get pending articles
    const pendingArticles = await publisherService.getPendingArticles();

    if (pendingArticles.length === 0) {
      console.log('✅ No pending articles to enrich!');
      return;
    }

    console.log(`Found ${pendingArticles.length} articles to enrich.\n`);

    let enrichedCount = 0;
    let failedCount = 0;

    for (const articleSummary of pendingArticles) {
      console.log(`\n${'─'.repeat(60)}`);
      console.log(`Processing: ${articleSummary.title}`);
      console.log(`${'─'.repeat(60)}`);

      try {
        // Get full article
        const article = await publisherService.getArticle(articleSummary.id);

        // Search for related content
        const searchResults = await serpApiService.searchRelatedArticles(
          article.title,
          article.excerpt
        );

        if (searchResults.length === 0) {
          console.log('⚠️ No related articles found. Skipping.');
          continue;
        }

        // Scrape related articles
        const scrapedArticles = await scraperService.scrapeMultiple(searchResults);
        const validArticles = scrapedArticles.filter(a => a.content && a.content.length > 100);

        if (validArticles.length === 0) {
          console.log('⚠️ Could not extract content. Skipping.');
          continue;
        }

        // Rewrite with Gemini
        const { enrichedContent, citations } = await geminiService.rewriteWithContext(
          article,
          validArticles
        );

        // Publish
        await publisherService.publishEnrichedContent(
          article.id,
          enrichedContent,
          citations
        );

        enrichedCount++;
        console.log('✅ Article enriched successfully!');

        // Rate limiting between articles
        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        console.error(`❌ Failed to enrich: ${error.message}`);
        failedCount++;
      }
    }

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                 BATCH ENRICHMENT COMPLETE                  ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log(`\n✅ Enriched: ${enrichedCount}`);
    console.log(`❌ Failed: ${failedCount}`);
    console.log(`⏭️ Skipped: ${pendingArticles.length - enrichedCount - failedCount}`);

  } catch (error) {
    console.error('\n❌ Batch enrichment failed:', error.message);
    process.exit(1);
  }
}

/**
 * Display usage information
 */
function showHelp() {
  console.log(`
Blog Content Enrichment Script
==============================

Usage: npm run <command>

Commands:
  start           Run with default options (enrich latest)
  enrich          Enrich the latest article
  enrich:latest   Same as 'enrich'
  enrich:all      Enrich all pending articles

Environment Variables (set in .env):
  SERPAPI_KEY         Your SerpAPI key (required)
  GEMINI_API_KEY      Your Google Gemini API key (required)
  LARAVEL_API_URL     Laravel API base URL (default: http://localhost:8000/api)
  MAX_SEARCH_RESULTS  Number of search results to use (default: 2)
  MAX_CONTENT_LENGTH  Max content length to scrape (default: 5000)

Examples:
  npm run enrich         # Enrich the latest article
  npm run enrich:all     # Enrich all pending articles

Prerequisites:
  1. Laravel API server must be running
  2. SerpAPI key must be configured
  3. Gemini API key must be configured
  4. At least one article must exist in the database
`);
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  showHelp();
} else if (args.includes('--enrich-all')) {
  enrichAllPending();
} else {
  // Default: enrich latest
  enrichLatestArticle();
}
