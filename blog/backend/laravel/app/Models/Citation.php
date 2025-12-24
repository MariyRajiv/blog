<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Citation extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<string>
     */
    protected $fillable = [
        'article_id',
        'source_title',
        'source_url',
        'snippet',
        'source_domain',
        'position',
    ];

    /**
     * Boot the model.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($citation) {
            if (empty($citation->source_domain) && !empty($citation->source_url)) {
                $citation->source_domain = parse_url($citation->source_url, PHP_URL_HOST);
            }
        });
    }

    /**
     * Get the article that owns the citation.
     */
    public function article(): BelongsTo
    {
        return $this->belongsTo(Article::class);
    }
}
