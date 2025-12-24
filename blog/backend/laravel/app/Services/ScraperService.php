<?php

namespace App\Services;

use App\Models\Article;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use DOMDocument;
use DOMXPath;

class ScraperService
{
    private const BLOG_URL = 'https://beyondchats.com/blogs/';
    private const MAX_ARTICLES = 5;

    /**
     * Scrape the oldest 5 blogs from BeyondChats
     *
     * @return array
     */
    public function scrapeBlogs(): array
    {
        $results = [
            'success' => [],
            'failed' => [],
            'skipped' => [],
        ];

        try {
            // Fetch the blog listing page
            $response = Http::timeout(30)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                ])
                ->get(self::BLOG_URL);

            if (!$response->successful()) {
                Log::error('Failed to fetch blog listing page', [
                    'status' => $response->status(),
                    'url' => self::BLOG_URL,
                ]);
                return [
                    'success' => [],
                    'failed' => ['Failed to fetch blog listing page'],
                    'skipped' => [],
                ];
            }

            $html = $response->body();
            $blogLinks = $this->extractBlogLinks($html);

            if (empty($blogLinks)) {
                Log::warning('No blog links found on the page');
                return [
                    'success' => [],
                    'failed' => ['No blog links found on the page'],
                    'skipped' => [],
                ];
            }

            // Take the oldest 5 (last 5 from the list, assuming newest first)
            $oldestBlogs = array_slice(array_reverse($blogLinks), 0, self::MAX_ARTICLES);

            foreach ($oldestBlogs as $blogUrl) {
                $result = $this->scrapeSingleBlog($blogUrl);

                if ($result['status'] === 'success') {
                    $results['success'][] = $result['article'];
                } elseif ($result['status'] === 'skipped') {
                    $results['skipped'][] = $result['message'];
                } else {
                    $results['failed'][] = $result['message'];
                }
            }

        } catch (\Exception $e) {
            Log::error('Scraping error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            $results['failed'][] = 'Scraping error: ' . $e->getMessage();
        }

        return $results;
    }

    /**
     * Extract blog links from the HTML
     *
     * @param string $html
     * @return array
     */
    private function extractBlogLinks(string $html): array
    {
        $links = [];

        libxml_use_internal_errors(true);
        $dom = new DOMDocument();
        $dom->loadHTML($html, LIBXML_NOERROR | LIBXML_NOWARNING);
        $xpath = new DOMXPath($dom);

        // Look for article links - common patterns
        $patterns = [
            '//article//a[@href]',
            '//div[contains(@class, "blog")]//a[@href]',
            '//div[contains(@class, "post")]//a[@href]',
            '//a[contains(@href, "/blog/")]',
            '//a[contains(@class, "post")]',
            '//h2/a[@href]',
            '//h3/a[@href]',
        ];

        foreach ($patterns as $pattern) {
            $nodes = $xpath->query($pattern);
            foreach ($nodes as $node) {
                $href = $node->getAttribute('href');
                if ($href && $this->isValidBlogUrl($href)) {
                    $fullUrl = $this->normalizeUrl($href);
                    if (!in_array($fullUrl, $links)) {
                        $links[] = $fullUrl;
                    }
                }
            }
        }

        libxml_clear_errors();
        return $links;
    }

    /**
     * Check if the URL is a valid blog post URL
     *
     * @param string $url
     * @return bool
     */
    private function isValidBlogUrl(string $url): bool
    {
        // Skip category, tag, author, and pagination links
        $skipPatterns = [
            '/category/',
            '/tag/',
            '/author/',
            '/page/',
            '#',
            'javascript:',
            '/blogs/$',
            '/blog/$',
        ];

        foreach ($skipPatterns as $pattern) {
            if (str_contains($url, $pattern)) {
                return false;
            }
        }

        // Must be a beyondchats blog URL or relative path
        return str_contains($url, 'beyondchats.com') ||
               str_starts_with($url, '/blog') ||
               str_starts_with($url, '/');
    }

    /**
     * Normalize the URL to a full URL
     *
     * @param string $url
     * @return string
     */
    private function normalizeUrl(string $url): string
    {
        if (str_starts_with($url, 'http')) {
            return $url;
        }

        $baseUrl = 'https://beyondchats.com';
        return $baseUrl . (str_starts_with($url, '/') ? $url : '/' . $url);
    }

    /**
     * Scrape a single blog post
     *
     * @param string $url
     * @return array
     */
    public function scrapeSingleBlog(string $url): array
    {
        try {
            // Check if article already exists
            $existingArticle = Article::where('original_url', $url)->first();
            if ($existingArticle) {
                return [
                    'status' => 'skipped',
                    'message' => "Article already exists: {$url}",
                ];
            }

            $response = Http::timeout(30)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                ])
                ->get($url);

            if (!$response->successful()) {
                return [
                    'status' => 'failed',
                    'message' => "Failed to fetch blog: {$url} (Status: {$response->status()})",
                ];
            }

            $html = $response->body();
            $articleData = $this->extractArticleData($html, $url);

            if (empty($articleData['title']) || empty($articleData['content'])) {
                return [
                    'status' => 'failed',
                    'message' => "Could not extract article content from: {$url}",
                ];
            }

            $article = Article::create([
                'title' => $articleData['title'],
                'slug' => Str::slug($articleData['title']),
                'excerpt' => $articleData['excerpt'],
                'content' => $articleData['content'],
                'original_url' => $url,
                'featured_image' => $articleData['featured_image'],
                'author' => $articleData['author'],
                'published_at' => $articleData['published_at'] ?? now(),
                'meta_data' => $articleData['meta_data'],
            ]);

            return [
                'status' => 'success',
                'article' => $article,
            ];

        } catch (\Exception $e) {
            Log::error('Failed to scrape single blog', [
                'url' => $url,
                'error' => $e->getMessage(),
            ]);
            return [
                'status' => 'failed',
                'message' => "Error scraping {$url}: {$e->getMessage()}",
            ];
        }
    }

    /**
     * Extract article data from HTML
     *
     * @param string $html
     * @param string $url
     * @return array
     */
    private function extractArticleData(string $html, string $url): array
    {
        libxml_use_internal_errors(true);
        $dom = new DOMDocument();
        $dom->loadHTML('<?xml encoding="UTF-8">' . $html, LIBXML_NOERROR | LIBXML_NOWARNING);
        $xpath = new DOMXPath($dom);

        $data = [
            'title' => '',
            'excerpt' => '',
            'content' => '',
            'featured_image' => '',
            'author' => '',
            'published_at' => null,
            'meta_data' => [],
        ];

        // Extract title
        $titleSelectors = [
            '//h1[@class and contains(@class, "title")]',
            '//article//h1',
            '//h1',
            '//meta[@property="og:title"]/@content',
            '//title',
        ];

        foreach ($titleSelectors as $selector) {
            $nodes = $xpath->query($selector);
            if ($nodes->length > 0) {
                $data['title'] = trim($nodes->item(0)->textContent ?? $nodes->item(0)->nodeValue);
                if (!empty($data['title'])) {
                    // Clean up title
                    $data['title'] = preg_replace('/\s+/', ' ', $data['title']);
                    $data['title'] = str_replace([' - BeyondChats', ' | BeyondChats'], '', $data['title']);
                    break;
                }
            }
        }

        // Extract content
        $contentSelectors = [
            '//article//div[contains(@class, "content")]',
            '//div[contains(@class, "post-content")]',
            '//div[contains(@class, "entry-content")]',
            '//div[contains(@class, "article-content")]',
            '//article',
            '//main//div[contains(@class, "content")]',
        ];

        foreach ($contentSelectors as $selector) {
            $nodes = $xpath->query($selector);
            if ($nodes->length > 0) {
                $content = $this->extractTextContent($nodes->item(0));
                if (strlen($content) > 200) {
                    $data['content'] = $content;
                    break;
                }
            }
        }

        // Fallback: extract all paragraphs
        if (empty($data['content'])) {
            $paragraphs = $xpath->query('//p');
            $contentParts = [];
            foreach ($paragraphs as $p) {
                $text = trim($p->textContent);
                if (strlen($text) > 50) {
                    $contentParts[] = $text;
                }
            }
            $data['content'] = implode("\n\n", $contentParts);
        }

        // Extract excerpt
        $excerptSelectors = [
            '//meta[@property="og:description"]/@content',
            '//meta[@name="description"]/@content',
            '//div[contains(@class, "excerpt")]',
        ];

        foreach ($excerptSelectors as $selector) {
            $nodes = $xpath->query($selector);
            if ($nodes->length > 0) {
                $data['excerpt'] = trim($nodes->item(0)->textContent ?? $nodes->item(0)->nodeValue);
                if (!empty($data['excerpt'])) {
                    break;
                }
            }
        }

        // Generate excerpt from content if not found
        if (empty($data['excerpt']) && !empty($data['content'])) {
            $data['excerpt'] = Str::limit(strip_tags($data['content']), 200);
        }

        // Extract featured image
        $imageSelectors = [
            '//meta[@property="og:image"]/@content',
            '//article//img/@src',
            '//div[contains(@class, "featured")]//img/@src',
        ];

        foreach ($imageSelectors as $selector) {
            $nodes = $xpath->query($selector);
            if ($nodes->length > 0) {
                $imageUrl = trim($nodes->item(0)->nodeValue);
                if (!empty($imageUrl)) {
                    $data['featured_image'] = str_starts_with($imageUrl, 'http')
                        ? $imageUrl
                        : 'https://beyondchats.com' . $imageUrl;
                    break;
                }
            }
        }

        // Extract author
        $authorSelectors = [
            '//meta[@name="author"]/@content',
            '//span[contains(@class, "author")]',
            '//a[contains(@class, "author")]',
            '//div[contains(@class, "author")]//a',
        ];

        foreach ($authorSelectors as $selector) {
            $nodes = $xpath->query($selector);
            if ($nodes->length > 0) {
                $data['author'] = trim($nodes->item(0)->textContent ?? $nodes->item(0)->nodeValue);
                if (!empty($data['author'])) {
                    break;
                }
            }
        }

        // Extract published date
        $dateSelectors = [
            '//meta[@property="article:published_time"]/@content',
            '//time/@datetime',
            '//span[contains(@class, "date")]',
        ];

        foreach ($dateSelectors as $selector) {
            $nodes = $xpath->query($selector);
            if ($nodes->length > 0) {
                $dateStr = trim($nodes->item(0)->textContent ?? $nodes->item(0)->nodeValue);
                if (!empty($dateStr)) {
                    try {
                        $data['published_at'] = new \DateTime($dateStr);
                    } catch (\Exception $e) {
                        // Ignore date parsing errors
                    }
                    break;
                }
            }
        }

        // Store original URL in meta data
        $data['meta_data'] = [
            'original_url' => $url,
            'scraped_at' => now()->toIso8601String(),
        ];

        libxml_clear_errors();
        return $data;
    }

    /**
     * Extract text content from a DOM node
     *
     * @param \DOMNode $node
     * @return string
     */
    private function extractTextContent(\DOMNode $node): string
    {
        $content = '';

        foreach ($node->childNodes as $child) {
            if ($child->nodeType === XML_TEXT_NODE) {
                $text = trim($child->textContent);
                if (!empty($text)) {
                    $content .= $text . ' ';
                }
            } elseif ($child->nodeType === XML_ELEMENT_NODE) {
                $tagName = $child->nodeName;

                // Skip script, style, and navigation elements
                if (in_array($tagName, ['script', 'style', 'nav', 'footer', 'header', 'aside'])) {
                    continue;
                }

                // Add line breaks for block elements
                if (in_array($tagName, ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'br'])) {
                    $content .= "\n\n";
                }

                $content .= $this->extractTextContent($child);
            }
        }

        // Clean up multiple newlines and spaces
        $content = preg_replace('/\n{3,}/', "\n\n", $content);
        $content = preg_replace('/[ \t]+/', ' ', $content);

        return trim($content);
    }
}
