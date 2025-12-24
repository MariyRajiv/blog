<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Citation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EnrichmentController extends Controller
{
    /**
     * Update article with enriched content and citations.
     */
    public function enrich(Request $request, string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'enriched_content' => 'required|string',
            'citations' => 'required|array',
            'citations.*.source_title' => 'required|string|max:255',
            'citations.*.source_url' => 'required|url|max:500',
            'citations.*.snippet' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Update article with enriched content
        $article->update([
            'enriched_content' => $request->enriched_content,
            'is_enriched' => true,
            'enriched_at' => now(),
        ]);

        // Remove existing citations and add new ones
        $article->citations()->delete();

        $position = 0;
        foreach ($request->citations as $citationData) {
            Citation::create([
                'article_id' => $article->id,
                'source_title' => $citationData['source_title'],
                'source_url' => $citationData['source_url'],
                'snippet' => $citationData['snippet'] ?? null,
                'source_domain' => parse_url($citationData['source_url'], PHP_URL_HOST),
                'position' => $position++,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Article enriched successfully',
            'data' => $article->fresh()->load('citations'),
        ]);
    }

    /**
     * Reset article enrichment.
     */
    public function reset(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        // Remove enriched content and citations
        $article->update([
            'enriched_content' => null,
            'is_enriched' => false,
            'enriched_at' => null,
        ]);

        $article->citations()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Article enrichment reset successfully',
            'data' => $article->fresh(),
        ]);
    }

    /**
     * Get all articles that need enrichment.
     */
    public function pending(): JsonResponse
    {
        $articles = Article::where('is_enriched', false)
            ->orderBy('created_at', 'asc')
            ->get(['id', 'title', 'slug', 'excerpt', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $articles,
            'count' => $articles->count(),
        ]);
    }

    /**
     * Get all enriched articles.
     */
    public function enriched(): JsonResponse
    {
        $articles = Article::with('citations')
            ->where('is_enriched', true)
            ->orderBy('enriched_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $articles,
            'count' => $articles->count(),
        ]);
    }
}
