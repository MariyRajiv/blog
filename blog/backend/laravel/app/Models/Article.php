<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Article extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<string>
     */
    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'content',
        'enriched_content',
        'original_url',
        'featured_image',
        'author',
        'is_enriched',
        'published_at',
        'enriched_at',
        'meta_data',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_enriched' => 'boolean',
        'published_at' => 'datetime',
        'enriched_at' => 'datetime',
        'meta_data' => 'array',
    ];

    /**
     * Boot the model.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($article) {
            if (empty($article->slug)) {
                $article->slug = Str::slug($article->title);
            }
        });
    }

    /**
     * Get the citations for the article.
     */
    public function citations(): HasMany
    {
        return $this->hasMany(Citation::class)->orderBy('position');
    }

    /**
     * Scope a query to only include enriched articles.
     */
    public function scopeEnriched($query)
    {
        return $query->where('is_enriched', true);
    }

    /**
     * Scope a query to only include non-enriched articles.
     */
    public function scopeNotEnriched($query)
    {
        return $query->where('is_enriched', false);
    }

    /**
     * Scope a query to order by published date.
     */
    public function scopeLatest($query)
    {
        return $query->orderBy('published_at', 'desc');
    }

    /**
     * Scope a query to order by oldest first.
     */
    public function scopeOldest($query)
    {
        return $query->orderBy('published_at', 'asc');
    }

    /**
     * Get the display content (enriched if available, otherwise original).
     */
    public function getDisplayContentAttribute(): string
    {
        return $this->enriched_content ?? $this->content;
    }
}
