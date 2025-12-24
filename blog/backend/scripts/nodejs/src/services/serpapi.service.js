import axios from 'axios';

/**
 * SerpAPI Service - Handles Google search queries via SerpAPI
 */
class SerpApiService {
  constructor() {
    this.apiKey = process.env.SERPAPI_KEY;
    this.baseUrl = 'https://serpapi.com/search.json';
    this.maxResults = parseInt(process.env.MAX_SEARCH_RESULTS) || 2;
  }

  /**
   * Validate that API key is configured
   */
  validateConfig() {
    if (!this.apiKey) {
      throw new Error('SERPAPI_KEY is not configured. Please set it in your .env file.');
    }
  }

  /**
   * Search Google for articles related to a topic
   * @param {string} query - Search query
   * @param {number} numResults - Number of results to return
   * @returns {Promise<Array>} - Array of search results
   */
  async search(query, numResults = this.maxResults) {
    this.validateConfig();

    try {
      console.log(`🔍 Searching Google for: "${query}"`);

      const response = await axios.get(this.baseUrl, {
        params: {
          api_key: this.apiKey,
          q: query,
          engine: 'google',
          num: numResults + 3, // Request more to filter
          gl: 'us',
          hl: 'en',
        },
        timeout: 30000,
      });

      const results = response.data.organic_results || [];

      // Filter and format results
      const filteredResults = results
        .filter(result => {
          // Exclude certain domains that might not have useful content
          const excludedDomains = ['youtube.com', 'facebook.com', 'twitter.com', 'linkedin.com'];
          const url = result.link || '';
          return !excludedDomains.some(domain => url.includes(domain));
        })
        .slice(0, numResults)
        .map(result => ({
          title: result.title || '',
          link: result.link || '',
          snippet: result.snippet || '',
          displayedLink: result.displayed_link || '',
        }));

      console.log(`✅ Found ${filteredResults.length} relevant results`);
      return filteredResults;

    } catch (error) {
      if (error.response) {
        console.error('SerpAPI Error:', error.response.data);
        throw new Error(`SerpAPI request failed: ${error.response.data.error || error.message}`);
      }
      throw new Error(`SerpAPI request failed: ${error.message}`);
    }
  }

  /**
   * Search for articles related to a blog post
   * @param {string} title - Article title
   * @param {string} excerpt - Article excerpt for context
   * @returns {Promise<Array>} - Array of related articles
   */
  async searchRelatedArticles(title, excerpt = '') {
    // Create a search query from the title
    // Remove common words and keep key terms
    const cleanTitle = title
      .replace(/[^\w\s]/g, '')
      .replace(/\b(the|a|an|is|are|was|were|be|been|being|have|has|had|do|does|did|will|would|could|should|may|might|must|shall|can|need|to|of|in|for|on|with|at|by|from|as|into|about|like|through|after|over|between|out|against|during|without|before|under|around|among)\b/gi, '')
      .trim();

    // Combine with excerpt keywords if available
    let searchQuery = cleanTitle;
    if (excerpt) {
      const excerptKeywords = excerpt
        .split(/\s+/)
        .filter(word => word.length > 5)
        .slice(0, 3)
        .join(' ');
      searchQuery = `${cleanTitle} ${excerptKeywords}`.trim();
    }

    // Add context for better results
    searchQuery = `${searchQuery} blog article`;

    return await this.search(searchQuery);
  }
}

export default new SerpApiService();
