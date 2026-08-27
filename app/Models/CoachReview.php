<?php

namespace App\Models;

use App\Enums\ReviewStatus;
use Database\Factories\CoachReviewFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CoachReview extends Model
{
    /** @use HasFactory<CoachReviewFactory> */
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'coach_profile_id',
        'coach_service_id',
        'moderated_by',
        'public_token',
        'reviewer_name',
        'reviewer_email',
        'rating',
        'title',
        'body',
        'status',
        'submitted_at',
        'approved_at',
        'hidden_at',
        'coach_reply',
        'coach_replied_at',
        'moderation_notes',
    ];

    protected $attributes = [
        'status' => ReviewStatus::Pending->value,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'status' => ReviewStatus::class,
            'submitted_at' => 'datetime',
            'approved_at' => 'datetime',
            'hidden_at' => 'datetime',
            'coach_replied_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function coachProfile(): BelongsTo
    {
        return $this->belongsTo(CoachProfile::class);
    }

    public function coachService(): BelongsTo
    {
        return $this->belongsTo(CoachService::class);
    }

    public function moderator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'moderated_by');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(ReviewReport::class);
    }

    public function scopeSubmitted(Builder $query): Builder
    {
        return $query->whereNotNull('submitted_at');
    }

    public function scopeApproved(Builder $query): Builder
    {
        return $query->where('status', ReviewStatus::Approved)
            ->whereNotNull('submitted_at');
    }

    public function isSubmitted(): bool
    {
        return $this->submitted_at !== null;
    }
}
