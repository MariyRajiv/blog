import axios from 'axios';

/**
 * Publisher Service - Handles publishing enriched content back to Laravel API
 */
class PublisherService {
  constructor() {
    this.baseUrl = process.env.LARAVEL_API_URL || 'http://localhost:8000/api';
    this.client = null;
  }

  /**
   * Initialize the HTTP client
   */
  initialize() {
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });
  }

  /**
   * Get the HTTP client
   * @returns {AxiosInstance}
   */
  getClient() {
    if (!this.client) {
      this.initialize();
    }
    return this.client;
  }

  /**
   * Get the latest article from the API
   * @returns {Promise<Object|null>} - Latest article or null
   */
  async getLatestArticle() {
    try {
      console.log('📥 Fetching latest article from API...');
      const response = await this.getClient().get('/articles/latest');

      if (response.data.success && response.data.data) {
        console.log(`✅ Found article: ${response.data.data.title}`);
        return response.data.data;
      }

      return null;
    } catch (error) {
      console.error('❌ Failed to fetch latest article:', error.message);
      throw new Error(`Failed to fetch latest article: ${error.message}`);
    }
  }

  /**
   * Get all articles pending enrichment
   * @returns {Promise<Array>} - Array of articles
   */
  async getPendingArticles() {
    try {
      console.log('📥 Fetching pending articles...');
      const response = await this.getClient().get('/enrichment/pending');

      if (response.data.success && response.data.data) {
        console.log(`✅ Found ${response.data.data.length} pending articles`);
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('❌ Failed to fetch pending articles:', error.message);
      throw new Error(`Failed to fetch pending articles: ${error.message}`);
    }
  }

  /**
   * Get a specific article by ID
   * @param {number} id - Article ID
   * @returns {Promise<Object|null>} - Article or null
   */
  async getArticle(id) {
    try {
      console.log(`📥 Fetching article ${id}...`);
      const response = await this.getClient().get(`/articles/${id}`);

      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return null;
    } catch (error) {
      console.error(`❌ Failed to fetch article ${id}:`, error.message);
      throw new Error(`Failed to fetch article: ${error.message}`);
    }
  }

  /**
   * Publish enriched content and citations for an article
   * @param {number} articleId - Article ID
   * @param {string} enrichedContent - Enriched HTML content
   * @param {Array} citations - Array of citation objects
   * @returns {Promise<Object>} - Updated article
   */
  async publishEnrichedContent(articleId, enrichedContent, citations) {
    try {
      console.log(`📤 Publishing enriched content for article ${articleId}...`);

      const response = await this.getClient().post(`/articles/${articleId}/enrich`, {
        enriched_content: enrichedContent,
        citations: citations,
      });

      if (response.data.success) {
        console.log('✅ Article enriched successfully');
        return response.data.data;
      }

      throw new Error('Failed to publish enriched content');
    } catch (error) {
      if (error.response) {
        console.error('API Error:', error.response.data);
        throw new Error(`Failed to publish: ${JSON.stringify(error.response.data)}`);
      }
      throw new Error(`Failed to publish enriched content: ${error.message}`);
    }
  }

  /**
   * Check API health
   * @returns {Promise<boolean>} - True if API is healthy
   */
  async checkHealth() {
    try {
      const response = await this.getClient().get('/health');
      return response.data.status === 'ok';
    } catch (error) {
      console.error('❌ API health check failed:', error.message);
      return false;
    }
  }

  /**
   * Get API statistics
   * @returns {Promise<Object>} - Statistics
   */
  async getStats() {
    try {
      const response = await this.getClient().get('/stats');
      return response.data.data;
    } catch (error) {
      console.error('❌ Failed to get stats:', error.message);
      return null;
    }
  }

  /**
   * Trigger blog scraping
   * @returns {Promise<Object>} - Scraping results
   */
  async triggerScraping() {
    try {
      console.log('🔄 Triggering blog scraping...');
      const response = await this.getClient().post('/scrape');

      if (response.data.success) {
        console.log('✅ Scraping completed:', response.data.message);
        return response.data.data;
      }

      throw new Error('Scraping failed');
    } catch (error) {
      console.error('❌ Failed to trigger scraping:', error.message);
      throw new Error(`Failed to trigger scraping: ${error.message}`);
    }
  }
}

export default new PublisherService();
