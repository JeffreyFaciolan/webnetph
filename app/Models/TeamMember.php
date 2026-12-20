<?php

namespace App\Models;

use App\Models\Concerns\Publishable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeamMember extends Model
{
    use HasFactory, Publishable;

    protected $fillable = [
        'name',
        'position',
        'bio',
        'profile_url',
        'photo_id',
        'sort_order',
        'status',
        'published_at',
        'created_by',
        'updated_by',
    ];

    public function photo(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'photo_id');
    }
}
