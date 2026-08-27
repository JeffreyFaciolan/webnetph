<?php

namespace App\Models;

use Database\Factories\CoachBlockedDateFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CoachBlockedDate extends Model
{
    /** @use HasFactory<CoachBlockedDateFactory> */
    use HasFactory;

    protected $fillable = [
        'coach_profile_id',
        'blocked_date',
        'reason',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'blocked_date' => 'date',
        ];
    }

    public function coachProfile(): BelongsTo
    {
        return $this->belongsTo(CoachProfile::class);
    }
}