import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Scraper Service - Handles web scraping for article content
 */
class ScraperService {
  constructor() {
    this.maxContentLength = parseInt(process.env.MAX_CONTENT_LENGTH) || 5000;
    this.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  }

  /**
   * Fetch and extract content from a URL
   * @param {string} url - URL to scrape
   * @returns {Promise<Object>} - Extracted content
   */
  async scrapeArticle(url) {
    try {
      console.log(`📄 Scraping article: ${url}`);

      const response = await axios.get(url, {
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        },
        timeout: 30000,
        maxRedirects: 5,
      });

      const html = response.data;
      const $ = cheerio.load(html);

      // Remove unwanted elements
      $('script, style, nav, footer, header, aside, .sidebar, .comments, .advertisement, .ad, .social-share, .related-posts').remove();

      // Extract title
      const title = this.extractTitle($);

      // Extract main content
      const content = this.extractContent($);

      // Extract meta description
      const metaDescription = $('meta[name="description"]').attr('content') ||
                             $('meta[property="og:description"]').attr('content') || '';

      console.log(`✅ Successfully scraped: ${title.substring(0, 50)}...`);

      return {
        url,
        title,
        content: content.substring(0, this.maxContentLength),
        metaDescription,
        domain: new URL(url).hostname,
      };

    } catch (error) {
      console.error(`❌ Failed to scrape ${url}:`, error.message);
      return {
        url,
        title: '',
        content: '',
        metaDescription: '',
        domain: new URL(url).hostname,
        error: error.message,
      };
    }
  }

  /**
   * Extract title from the page
   * @param {CheerioAPI} $ - Cheerio instance
   * @returns {string} - Page title
   */
  extractTitle($) {
    const selectors = [
      'h1',
      'article h1',
      '.post-title',
      '.entry-title',
      '.article-title',
      'meta[property="og:title"]',
      'title',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length) {
        const text = selector.includes('meta')
          ? element.attr('content')
          : element.text();
        if (text && text.trim().length > 0) {
          return text.trim().replace(/\s+/g, ' ');
        }
      }
    }

    return '';
  }

  /**
   * Extract main content from the page
   * @param {CheerioAPI} $ - Cheerio instance
   * @returns {string} - Page content
   */
  extractContent($) {
    const contentSelectors = [
      'article',
      '.post-content',
      '.entry-content',
      '.article-content',
      '.content',
      'main',
      '[role="main"]',
    ];

    let content = '';

    // Try to find main content container
    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length) {
        content = this.extractTextFromElement($, element);
        if (content.length > 200) {
          break;
        }
      }
    }

    // Fallback: extract all paragraphs
    if (content.length < 200) {
      const paragraphs = [];
      $('p').each((_, el) => {
        const text = $(el).text().trim();
        if (text.length > 50) {
          paragraphs.push(text);
        }
      });
      content = paragraphs.join('\n\n');
    }

    // Clean up the content
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();

    return content;
  }

  /**
   * Extract text from a DOM element
   * @param {CheerioAPI} $ - Cheerio instance
   * @param {Cheerio} element - Element to extract text from
   * @returns {string} - Extracted text
   */
  extractTextFromElement($, element) {
    const texts = [];

    const processNode = (node) => {
      if (node.type === 'text') {
        const text = $(node).text().trim();
        if (text) {
          texts.push(text);
        }
      } else if (node.type === 'tag') {
        const tagName = node.name;

        // Skip certain tags
        if (['script', 'style', 'nav', 'footer', 'header'].includes(tagName)) {
          return;
        }

        // Add paragraph breaks for block elements
        if (['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'br'].includes(tagName)) {
          texts.push('\n\n');
        }

        $(node).contents().each((_, child) => {
          processNode(child);
        });
      }
    };

    element.contents().each((_, node) => {
      processNode(node);
    });

    return texts.join(' ').replace(/\n\s*\n/g, '\n\n').trim();
  }

  /**
   * Scrape multiple articles
   * @param {Array<{title: string, link: string, snippet: string}>} searchResults - Search results
   * @returns {Promise<Array>} - Array of scraped articles
   */
  async scrapeMultiple(searchResults) {
    const scrapedArticles = [];

    for (const result of searchResults) {
      const scraped = await this.scrapeArticle(result.link);
      scrapedArticles.push({
        ...scraped,
        searchTitle: result.title,
        searchSnippet: result.snippet,
      });

      // Small delay to be respectful to servers
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return scrapedArticles;
  }
}

export default new ScraperService();
