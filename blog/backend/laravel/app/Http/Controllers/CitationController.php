<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Citation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CitationController extends Controller
{
    /**
     * Get all citations for an article.
     */
    public function index(string $articleId): JsonResponse
    {
        $article = Article::find($articleId);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $citations = $article->citations()->orderBy('position')->get();

        return response()->json([
            'success' => true,
            'data' => $citations,
        ]);
    }

    /**
     * Store a new citation for an article.
     */
    public function store(Request $request, string $articleId): JsonResponse
    {
        $article = Article::find($articleId);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'source_title' => 'required|string|max:255',
            'source_url' => 'required|url|max:500',
            'snippet' => 'nullable|string',
            'position' => 'nullable|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $data['article_id'] = $article->id;

        // Set position if not provided
        if (!isset($data['position'])) {
            $maxPosition = $article->citations()->max('position') ?? -1;
            $data['position'] = $maxPosition + 1;
        }

        // Extract domain from URL
        $data['source_domain'] = parse_url($data['source_url'], PHP_URL_HOST);

        $citation = Citation::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Citation created successfully',
            'data' => $citation,
        ], 201);
    }

    /**
     * Store multiple citations for an article.
     */
    public function storeBulk(Request $request, string $articleId): JsonResponse
    {
        $article = Article::find($articleId);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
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

        $citations = [];
        $position = $article->citations()->max('position') ?? -1;

        foreach ($request->citations as $citationData) {
            $position++;
            $citation = Citation::create([
                'article_id' => $article->id,
                'source_title' => $citationData['source_title'],
                'source_url' => $citationData['source_url'],
                'snippet' => $citationData['snippet'] ?? null,
                'source_domain' => parse_url($citationData['source_url'], PHP_URL_HOST),
                'position' => $position,
            ]);
            $citations[] = $citation;
        }

        return response()->json([
            'success' => true,
            'message' => count($citations) . ' citations created successfully',
            'data' => $citations,
        ], 201);
    }

    /**
     * Update a citation.
     */
    public function update(Request $request, string $articleId, string $citationId): JsonResponse
    {
        $citation = Citation::where('article_id', $articleId)
            ->where('id', $citationId)
            ->first();

        if (!$citation) {
            return response()->json([
                'success' => false,
                'message' => 'Citation not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'source_title' => 'sometimes|string|max:255',
            'source_url' => 'sometimes|url|max:500',
            'snippet' => 'nullable|string',
            'position' => 'nullable|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Update domain if URL changed
        if (isset($data['source_url'])) {
            $data['source_domain'] = parse_url($data['source_url'], PHP_URL_HOST);
        }

        $citation->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Citation updated successfully',
            'data' => $citation->fresh(),
        ]);
    }

    /**
     * Delete a citation.
     */
    public function destroy(string $articleId, string $citationId): JsonResponse
    {
        $citation = Citation::where('article_id', $articleId)
            ->where('id', $citationId)
            ->first();

        if (!$citation) {
            return response()->json([
                'success' => false,
                'message' => 'Citation not found',
            ], 404);
        }

        $citation->delete();

        return response()->json([
            'success' => true,
            'message' => 'Citation deleted successfully',
        ]);
    }

    /**
     * Delete all citations for an article.
     */
    public function destroyAll(string $articleId): JsonResponse
    {
        $article = Article::find($articleId);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
            ], 404);
        }

        $count = $article->citations()->delete();

        return response()->json([
            'success' => true,
            'message' => "{$count} citations deleted successfully",
        ]);
    }
}
