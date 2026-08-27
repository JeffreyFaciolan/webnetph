<?php

namespace App\Models;

use Database\Factories\CoachAvailabilityFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CoachAvailability extends Model
{
    /** @use HasFactory<CoachAvailabilityFactory> */
    use HasFactory;

    protected $table = 'coach_availability';

    protected $fillable = [
        'coach_profile_id',
        'weekday',
        'starts_at',
        'ends_at',
        'slot_interval_minutes',
        'is_active',
    ];

    protected $attributes = [
        'slot_interval_minutes' => 60,
        'is_active' => true,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'weekday' => 'integer',
            'slot_interval_minutes' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function coachProfile(): BelongsTo
    {
        return $this->belongsTo(CoachProfile::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('weekday')->orderBy('starts_at');
    }
}