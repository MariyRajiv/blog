<?php

namespace App\Http\Controllers\Api;

use App\Models\Article;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use App\Http\Resources\ArticleResource;

class ArticleController extends Controller
{
    /**
     * Display a listing of the articles.
     */
    public function index(Request $request): ResourceCollection
    {
        $perPage = $request->input('per_page', 15);
        $source = $request->input('source');

        $query = Article::query();

        if ($source) {
            $query->fromSource($source);
        }

        $articles = $query->orderBy('published_at', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return ArticleResource::collection($articles);
    }

    /**
     * Display the specified article.
     */
    public function show(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
                'error' => 'No article found with the given ID',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new ArticleResource($article),
        ]);
    }

    /**
     * Store a newly created article in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:500',
            'content' => 'required|string',
            'url' => 'required|string|url|unique:articles,url',
            'source' => 'nullable|string|max:50',
            'author' => 'nullable|string|max:255',
            'published_at' => 'nullable|date',
        ]);

        $article = Article::create([
            ...$validated,
            'source' => $validated['source'] ?? 'beyondchats',
            'scraped_at' => now(),
            'is_updated' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Article created successfully',
            'data' => new ArticleResource($article),
        ], 201);
    }

    /**
     * Update the specified article in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
                'error' => 'No article found with the given ID',
            ], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:500',
            'content' => 'sometimes|required|string',
            'url' => 'sometimes|required|string|url|unique:articles,url,'.$id,
            'source' => 'nullable|string|max:50',
            'author' => 'nullable|string|max:255',
            'published_at' => 'nullable|date',
        ]);

        $article->update([
            ...$validated,
            'is_updated' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Article updated successfully',
            'data' => new ArticleResource($article),
        ]);
    }

    /**
     * Remove the specified article from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found',
                'error' => 'No article found with the given ID',
            ], 404);
        }

        $article->delete();

        return response()->json([
            'success' => true,
            'message' => 'Article deleted successfully',
        ]);
    }
}
