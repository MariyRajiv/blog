import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Gemini AI Service - Handles content rewriting using Google's Gemini API
 */
class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.model = null;
  }

  /**
   * Initialize the Gemini model
   */
  initialize() {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is not configured. Please set it in your .env file.');
    }

    const genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  /**
   * Rewrite article content with additional context from related articles
   * @param {Object} originalArticle - Original article data
   * @param {Array} relatedArticles - Scraped related articles
   * @returns {Promise<Object>} - Rewritten content with citations
   */
  async rewriteWithContext(originalArticle, relatedArticles) {
    if (!this.model) {
      this.initialize();
    }

    console.log('🤖 Generating enriched content with Gemini AI...');

    // Prepare context from related articles
    const contextSummary = relatedArticles
      .filter(article => article.content && article.content.length > 100)
      .map((article, index) => {
        return `Source ${index + 1} (${article.domain}):
Title: ${article.title}
Key Points: ${article.content.substring(0, 1500)}
---`;
      })
      .join('\n\n');

    const prompt = `You are an expert content writer. Your task is to enhance and rewrite the following blog article by incorporating insights from related sources. The rewritten content should:

1. Maintain the original article's main message and tone
2. Add new insights and information from the related sources
3. Be more comprehensive and informative
4. Include natural citations to the sources used (use [1], [2] format)
5. Be well-structured with clear paragraphs
6. Be engaging and easy to read
7. Be approximately 20-30% longer than the original

ORIGINAL ARTICLE:
Title: ${originalArticle.title}
Content:
${originalArticle.content}

RELATED SOURCES FOR CONTEXT:
${contextSummary}

Please rewrite the article, enriching it with relevant information from the sources. Include citation markers [1], [2] etc. where you use information from each source. Format the output as clean, well-structured HTML with paragraphs (<p> tags), headings (<h2>, <h3> tags where appropriate), and lists (<ul>, <li> tags where appropriate).

Only output the rewritten HTML content, nothing else.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let enrichedContent = response.text();

      // Clean up the response
      enrichedContent = enrichedContent
        .replace(/```html\n?/gi, '')
        .replace(/```\n?/gi, '')
        .trim();

      // Validate that we got HTML content
      if (!enrichedContent.includes('<') && !enrichedContent.includes('>')) {
        // Wrap plain text in paragraphs
        enrichedContent = enrichedContent
          .split('\n\n')
          .map(para => `<p>${para}</p>`)
          .join('\n');
      }

      console.log('✅ Content enrichment completed');

      // Prepare citations
      const citations = relatedArticles
        .filter(article => article.content && article.content.length > 100)
        .map((article, index) => ({
          source_title: article.title || article.searchTitle || `Source ${index + 1}`,
          source_url: article.url,
          snippet: article.searchSnippet || article.metaDescription || article.content.substring(0, 200),
        }));

      return {
        enrichedContent,
        citations,
      };

    } catch (error) {
      console.error('❌ Gemini API error:', error.message);
      throw new Error(`Failed to generate enriched content: ${error.message}`);
    }
  }

  /**
   * Generate a summary of an article
   * @param {string} content - Article content
   * @returns {Promise<string>} - Summary
   */
  async summarize(content) {
    if (!this.model) {
      this.initialize();
    }

    const prompt = `Summarize the following article in 2-3 sentences:

${content.substring(0, 3000)}

Summary:`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Summarization error:', error.message);
      return '';
    }
  }

  /**
   * Extract key topics from an article
   * @param {string} title - Article title
   * @param {string} content - Article content
   * @returns {Promise<Array<string>>} - Key topics
   */
  async extractTopics(title, content) {
    if (!this.model) {
      this.initialize();
    }

    const prompt = `Extract 3-5 main topics or keywords from the following article. Return them as a comma-separated list.

Title: ${title}
Content: ${content.substring(0, 2000)}

Topics:`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const topics = response.text()
        .split(',')
        .map(topic => topic.trim())
        .filter(topic => topic.length > 0);
      return topics;
    } catch (error) {
      console.error('Topic extraction error:', error.message);
      return [];
    }
  }
}

export default new GeminiService();
