<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class PortfolioItem extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'title',
        'slug',
        'category',
        'description',
        'image_url',
        'status',
        'uploaded_at',
        'author_id',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'uploaded_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (PortfolioItem $item): void {
            if (blank($item->slug) || ($item->isDirty('title') && ! $item->isDirty('slug'))) {
                $item->slug = static::uniqueSlug($item->title, $item->id);
            }
        });
    }

    public static function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'project-'.Str::lower(Str::random(6));
        $slug = $base;
        $counter = 1;

        while (static::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
