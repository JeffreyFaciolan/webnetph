<?php

namespace App\Models;

use App\Enums\ReviewReportStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReviewReport extends Model
{
    protected $fillable = [
        'coach_review_id',
        'resolved_by',
        'reporter_name',
        'reporter_email',
        'reason',
        'details',
        'status',
        'resolved_at',
    ];

    protected $attributes = [
        'status' => ReviewReportStatus::Pending->value,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ReviewReportStatus::class,
            'resolved_at' => 'datetime',
        ];
    }

    public function coachReview(): BelongsTo
    {
        return $this->belongsTo(CoachReview::class);
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }
}
