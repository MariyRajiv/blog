<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Article extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'title',
        'content',
        'url',
        'source',
        'author',
        'published_at',
        'scraped_at',
        'is_updated',
    ];

    protected $casts = [
        'published_at' => 'datetime',
        'scraped_at' => 'datetime',
        'is_updated' => 'boolean',
    ];

    /**
     * Get the route key for the model.
     */
    public function getRouteKeyName(): string
    {
        return 'id';
    }

    /**
     * Scope for articles from a specific source.
     */
    public function scopeFromSource($query, string $source)
    {
        return $query->where('source', $source);
    }

    /**
     * Scope for recently scraped articles.
     */
    public function scopeRecentlyScraped($query, int $days = 7)
    {
        return $query->where('scraped_at', '>=', now()->subDays($days));
    }
}
