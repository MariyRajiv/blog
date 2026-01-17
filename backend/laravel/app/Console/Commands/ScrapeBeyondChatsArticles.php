<?php

namespace App\Console\Commands;

use App\Models\Article;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\DomCrawler\Crawler;

class ScrapeBeyondChatsArticles extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'scraper:beyondchats {--pages=1 : Number of pages to scrape}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Scrape articles from BeyondChats blog';

    /**
     * Base URL for the BeyondChats blog.
     */
    private const BASE_URL = 'https://beyondchats.com';

    /**
     * Blog page URL pattern.
     */
    private const BLOG_PAGE_URL = self::BASE_URL . '/blogs?page={page}';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Starting BeyondChats article scraper...');
        Log::info('BeyondChats scraper started');

        $pages = (int) $this->option('pages');

        try {
            $totalScraped = 0;
            $totalSkipped = 0;
            $totalErrors = 0;

            // Scrape the specified number of pages
            for ($page = 1; $page <= $pages; $page++) {
                $this->info("Scraping page {$page}...");

                $result = $this->scrapePage($page);

                $totalScraped += $result['scraped'];
                $totalSkipped += $result['skipped'];
                $totalErrors += $result['errors'];

                $this->info("Page {$page}: Scraped {$result['scraped']}, Skipped {$result['skipped']}, Errors {$result['errors']}");
            }

            $this->info('');
            $this->info('Scraping completed!');
            $this->info("Total scraped: {$totalScraped}");
            $this->info("Total skipped (duplicates): {$totalSkipped}");
            $this->info("Total errors: {$totalErrors}");

            Log::info('BeyondChats scraper completed', [
                'total_scraped' => $totalScraped,
                'total_skipped' => $totalSkipped,
                'total_errors' => $totalErrors,
            ]);

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error("Scraping failed: {$e->getMessage()}");
            Log::error('BeyondChats scraper failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return Command::FAILURE;
        }
    }

    /**
     * Scrape a single page of blog articles.
     */
    private function scrapePage(int $page): array
    {
        $url = str_replace('{page}', $page, self::BLOG_PAGE_URL);
        $scraped = 0;
        $skipped = 0;
        $errors = 0;

        try {
            $response = Http::withUserAgent('BeyondChats-Scraper/1.0')
                ->timeout(30)
                ->get($url);

            if (!$response->successful()) {
                $this->error("Failed to fetch page {$page}: HTTP {$response->status()}");
                Log::warning('Failed to fetch BeyondChats page', [
                    'page' => $page,
                    'url' => $url,
                    'status' => $response->status(),
                ]);

                return ['scraped' => 0, 'skipped' => 0, 'errors' => 1];
            }

            $html = $response->body();
            $crawler = new Crawler($html);

            // Find all article links on the page
            $articleLinks = $crawler->filter('a[href*="/blogs/"]')->each(function (Crawler $node) {
                $href = $node->attr('href');
                // Only get article links (not pagination or other links)
                if (preg_match('#/blogs/[\w-]+$#', $href) || preg_match('#/blogs/\d+#', $href)) {
                    return self::BASE_URL . $href;
                }
                return null;
            });

            // Filter and deduplicate links
            $articleLinks = array_filter(array_unique($articleLinks));

            $this->info("Found " . count($articleLinks) . " article links on page {$page}");

            foreach ($articleLinks as $articleUrl) {
                try {
                    $result = $this->scrapeArticle($articleUrl);

                    if ($result['created']) {
                        $scraped++;
                        $this->info("  ✓ Scraped: {$result['title']}");
                    } else {
                        $skipped++;
                        $this->info("  ⊘ Skipped (duplicate): {$result['title']}");
                    }
                } catch (\Exception $e) {
                    $errors++;
                    $this->error("  ✗ Error scraping {$articleUrl}: {$e->getMessage()}");
                    Log::warning('Failed to scrape article', [
                        'url' => $articleUrl,
                        'error' => $e->getMessage(),
                    ]);
                }
            }

            // Sort articles by date (oldest first) and take 5 if needed
            // This is handled at the article level by fetching individual article pages
        } catch (\Exception $e) {
            $this->error("Error processing page {$page}: {$e->getMessage()}");
            Log::error('Error processing BeyondChats page', [
                'page' => $page,
                'error' => $e->getMessage(),
            ]);

            return ['scraped' => 0, 'skipped' => 0, 'errors' => 1];
        }

        return [
            'scraped' => $scraped,
            'skipped' => $skipped,
            'errors' => $errors,
        ];
    }

    /**
     * Scrape a single article and store it in the database.
     */
    private function scrapeArticle(string $url): array
    {
        $response = Http::withUserAgent('BeyondChats-Scraper/1.0')
            ->timeout(30)
            ->get($url);

        if (!$response->successful()) {
            throw new \Exception("Failed to fetch article: HTTP {$response->status()}");
        }

        $html = $response->body();
        $crawler = new Crawler($html);

        // Extract article title
        $title = $crawler->filter('h1')->first()->text(null, true);

        if (empty($title)) {
            // Try alternative selectors
            $title = $crawler->filter('article h1')->first()->text(null, true);
        }

        if (empty($title)) {
            $title = $crawler->filter('title')->first()->text();
            $title = str_replace(' - BeyondChats', '', $title);
        }

        // Extract article content
        $content = '';
        $contentNodes = $crawler->filter('article .content, article .blog-content, .blog-post-content, .post-body');

        if ($contentNodes->count() > 0) {
            $content = $contentNodes->html();
            // Clean up HTML and extract text
            $content = strip_tags($content);
            $content = html_entity_decode($content);
            $content = preg_replace('/\s+/', ' ', trim($content));
        } else {
            // Fallback: get all paragraphs from article
            $paragraphs = $crawler->filter('article p')->each(function (Crawler $node) {
                return $node->text(null, true);
            });
            $content = implode("\n\n", $paragraphs);
        }

        // Extract author
        $author = null;
        $authorNode = $crawler->filter('.author, .byline, [rel="author"], .post-author');

        if ($authorNode->count() > 0) {
            $author = $authorNode->first()->text(null, true);
            $author = trim($author);
        }

        // Extract published date
        $publishedAt = null;
        $dateNode = $crawler->filter('time, .date, .published, .post-date');

        if ($dateNode->count() > 0) {
            $dateString = $dateNode->first()->attr('datetime') ?? $dateNode->first()->text(null, true);

            if ($dateString) {
                try {
                    $publishedAt = \Carbon\Carbon::parse($dateString);
                } catch (\Exception $e) {
                    $publishedAt = now();
                }
            }
        }

        if (!$publishedAt) {
            $publishedAt = now();
        }

        // Check for existing article with this URL
        $existingArticle = Article::where('url', $url)->first();

        if ($existingArticle) {
            return [
                'created' => false,
                'title' => $title,
            ];
        }

        // Create new article
        Article::create([
            'title' => $title,
            'content' => $content,
            'url' => $url,
            'source' => 'beyondchats',
            'author' => $author,
            'published_at' => $publishedAt,
            'scraped_at' => now(),
            'is_updated' => false,
        ]);

        Log::info('Article scraped and stored', [
            'title' => $title,
            'url' => $url,
            'author' => $author,
        ]);

        return [
            'created' => true,
            'title' => $title,
        ];
    }
}
