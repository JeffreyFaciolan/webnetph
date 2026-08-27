<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Database\Factories\CoachPaymentFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CoachPayment extends Model
{
    /** @use HasFactory<CoachPaymentFactory> */
    use HasFactory;

    protected $fillable = [
        'coach_profile_id',
        'subscription_plan_id',
        'platform_payment_method_id',
        'coach_subscription_id',
        'reviewed_by',
        'status',
        'amount',
        'reference_number',
        'payer_name',
        'proof_path',
        'plan_name',
        'plan_price',
        'duration_days',
        'payment_method_name',
        'payment_account_name',
        'payment_account_number',
        'notes',
        'admin_notes',
        'submitted_at',
        'reviewed_at',
        'approved_at',
        'rejected_at',
    ];

    protected $attributes = [
        'status' => PaymentStatus::Pending->value,
    ];

    protected $appends = [
        'proof_url',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => PaymentStatus::class,
            'amount' => 'decimal:2',
            'plan_price' => 'decimal:2',
            'duration_days' => 'integer',
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'approved_at' => 'datetime',
            'rejected_at' => 'datetime',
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

    public function platformPaymentMethod(): BelongsTo
    {
        return $this->belongsTo(PlatformPaymentMethod::class);
    }

    public function coachSubscription(): BelongsTo
    {
        return $this->belongsTo(CoachSubscription::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function scopePending(Builder $query): Builder
    {
        return $query->where('status', PaymentStatus::Pending);
    }

    public function getProofUrlAttribute(): string
    {
        return route('payments.proof.show', $this);
    }
}
