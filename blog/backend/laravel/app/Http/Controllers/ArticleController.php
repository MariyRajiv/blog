<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Services\ScraperService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    /**
     * Display a listing of articles.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Article::with('citations');

        // Filter by enriched status
        if ($request->has('enriched')) {
            $enriched = filter_var($request->enriched, FILTER_VALIDATE_BOOLEAN);
            $query->where('is_enriched', $enriched);
        }

        // Search by title or content
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', "%{$search}%")
                    ->orWhere('content', 'ilike', "%{$search}%")
                    ->orWhere('excerpt', 'ilike', "%{$search}%");
            });
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $allowedSorts = ['created_at', 'updated_at', 'published_at', 'title'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder === 'asc' ? 'asc' : 'desc');
        }

        // Pagination
        $perPage = min($request->get('per_page', 15), 100);
        $articles = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $articles->items(),
            'meta' => [
                'current_page' => $articles->currentPage(),
                'last_page' => $articles->lastPage(),
                'per_page' => $articles->perPage(),
                'total' => $articles->total(),
            ],
        ]);
    }

    /**
     * Store a newly created article.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'excerpt' => 'nullable|string|max:500',
            'original_url' => 'nullable|url|max:255',
            'featured_image' => 'nullable|url|max:255',
            'author' => 'nullable|string|max:100',
            'published_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $data['slug'] = Str::slug($data['title']);

        // Generate excerpt if not provided
        if (empty($data['excerpt'])) {
            $data['excerpt'] = Str::limit(strip_tags($data['content']), 200);
        }

        // Ensure unique slug
        $originalSlug = $data['slug'];
        $counter = 1;
        while (Article::where('slug', $data['slug'])->exists()) {
            $data['slug'] = $originalSlug . '-' . $counter++;
        }

        $article = Article::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Article created successfully',
            'data' => $article->load('citations'),
        ], 201);
    }

    /**
     * Display the specified article.
     */
    public function show(string $id): JsonResponse
    {
        $article = Article::with('citations')->find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $article,
        ]);
    }

    /**
     * Update the specified article.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'excerpt' => 'nullable|string|max:500',
            'enriched_content' => 'nullable|string',
            'original_url' => 'nullable|url|max:255',
            'featured_image' => 'nullable|url|max:255',
            'author' => 'nullable|string|max:100',
            'is_enriched' => 'sometimes|boolean',
            'published_at' => 'nullable|date',
            'enriched_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Update slug if title changed
        if (isset($data['title']) && $data['title'] !== $article->title) {
            $newSlug = Str::slug($data['title']);
            $originalSlug = $newSlug;
            $counter = 1;
            while (Article::where('slug', $newSlug)->where('id', '!=', $id)->exists()) {
                $newSlug = $originalSlug . '-' . $counter++;
            }
            $data['slug'] = $newSlug;
        }

        $article->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Article updated successfully',
            'data' => $article->fresh()->load('citations'),
        ]);
    }

    /**
     * Remove the specified article.
     */
    public function destroy(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $article->delete();

        return response()->json([
            'success' => true,
            'message' => 'Article deleted successfully',
        ]);
    }

    /**
     * Get article by slug.
     */
    public function showBySlug(string $slug): JsonResponse
    {
        $article = Article::with('citations')->where('slug', $slug)->first();

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $article,
        ]);
    }

    /**
     * Get latest article (for enrichment).
     */
    public function latest(): JsonResponse
    {
        $article = Article::with('citations')
            ->orderBy('created_at', 'desc')
            ->first();

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'No articles found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $article,
        ]);
    }

    /**
     * Trigger scraping of blogs.
     */
    public function scrape(ScraperService $scraperService): JsonResponse
    {
        $results = $scraperService->scrapeBlogs();

        $successCount = count($results['success']);
        $failedCount = count($results['failed']);
        $skippedCount = count($results['skipped']);

        return response()->json([
            'success' => true,
            'message' => "Scraping completed. Success: {$successCount}, Failed: {$failedCount}, Skipped: {$skippedCount}",
            'data' => [
                'success' => array_map(fn($article) => [
                    'id' => $article->id,
                    'title' => $article->title,
                    'url' => $article->original_url,
                ], $results['success']),
                'failed' => $results['failed'],
                'skipped' => $results['skipped'],
            ],
        ]);
    }

    /**
     * Get statistics about articles.
     */
    public function stats(): JsonResponse
    {
        $total = Article::count();
        $enriched = Article::where('is_enriched', true)->count();
        $notEnriched = Article::where('is_enriched', false)->count();
        $recentArticles = Article::orderBy('created_at', 'desc')
            ->take(5)
            ->get(['id', 'title', 'is_enriched', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'enriched' => $enriched,
                'not_enriched' => $notEnriched,
                'recent_articles' => $recentArticles,
            ],
        ]);
    }
}
