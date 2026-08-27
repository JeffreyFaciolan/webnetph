<?php

namespace App\Models;

use App\Support\PublicUploadUrl;
use Database\Factories\OjtProgramImageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OjtProgramImage extends Model
{
    /** @use HasFactory<OjtProgramImageFactory> */
    use HasFactory;

    protected $fillable = [
        'ojt_program_id',
        'path',
        'is_primary',
        'sort_order',
    ];

    protected $attributes = [
        'is_primary' => false,
        'sort_order' => 0,
    ];

    protected $appends = [
        'image_url',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(OjtProgram::class, 'ojt_program_id');
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->path ? PublicUploadUrl::make($this->path) : null;
    }
}