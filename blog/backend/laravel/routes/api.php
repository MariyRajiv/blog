<?php

use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CitationController;
use App\Http\Controllers\EnrichmentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Health check
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
    ]);
});

// Statistics
Route::get('/stats', [ArticleController::class, 'stats']);

// Articles CRUD
Route::prefix('articles')->group(function () {
    Route::get('/', [ArticleController::class, 'index']);
    Route::post('/', [ArticleController::class, 'store']);
    Route::get('/latest', [ArticleController::class, 'latest']);
    Route::get('/slug/{slug}', [ArticleController::class, 'showBySlug']);
    Route::get('/{id}', [ArticleController::class, 'show']);
    Route::put('/{id}', [ArticleController::class, 'update']);
    Route::delete('/{id}', [ArticleController::class, 'destroy']);

    // Citations for articles
    Route::get('/{articleId}/citations', [CitationController::class, 'index']);
    Route::post('/{articleId}/citations', [CitationController::class, 'store']);
    Route::post('/{articleId}/citations/bulk', [CitationController::class, 'storeBulk']);
    Route::put('/{articleId}/citations/{citationId}', [CitationController::class, 'update']);
    Route::delete('/{articleId}/citations/{citationId}', [CitationController::class, 'destroy']);
    Route::delete('/{articleId}/citations', [CitationController::class, 'destroyAll']);

    // Enrichment
    Route::post('/{id}/enrich', [EnrichmentController::class, 'enrich']);
    Route::post('/{id}/reset', [EnrichmentController::class, 'reset']);
});

// Enrichment status
Route::prefix('enrichment')->group(function () {
    Route::get('/pending', [EnrichmentController::class, 'pending']);
    Route::get('/enriched', [EnrichmentController::class, 'enriched']);
});

// Scraping
Route::post('/scrape', [ArticleController::class, 'scrape']);
