<?php

namespace App\Models;

use App\Enums\SubscriptionStatus;
use App\Support\PlatformSettings;
use Database\Factories\CoachSubscriptionFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CoachSubscription extends Model
{
    /** @use HasFactory<CoachSubscriptionFactory> */
    use HasFactory;

    protected $fillable = [
        'coach_profile_id',
        'subscription_plan_id',
        'activated_by',
        'status',
        'plan_name',
        'plan_price',
        'duration_days',
        'starts_at',
        'ends_at',
        'cancelled_at',
        'notes',
    ];

    protected $attributes = [
        'status' => SubscriptionStatus::Active->value,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => SubscriptionStatus::class,
            'plan_price' => 'decimal:2',
            'duration_days' => 'integer',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function coachProfile(): BelongsTo
    {
        return $this->belongsTo(CoachProfile::class);
    }

    public function subscriptionPlan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class);
    }

    public function activatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'activated_by');
    }

    public function payment(): HasOne
    {
        return $this->hasOne(CoachPayment::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query
            ->where('status', SubscriptionStatus::Active)
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>', now());
    }

    /**
     * Active, plus the admin-configured grace window after expiry.
     */
    public function scopeActiveWithGrace(Builder $query): Builder
    {
        return $query
            ->where('status', SubscriptionStatus::Active)
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>', now()->subDays(app(PlatformSettings::class)->coachGraceDays()));
    }
}
