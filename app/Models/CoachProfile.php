<?php

namespace App\Models;

use App\Enums\BookingMode;
use App\Enums\CoachProfileStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Support\PlatformSettings;
use App\Support\PublicUploadUrl;
use Database\Factories\CoachProfileFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Collection;

class CoachProfile extends Model
{
    /** @use HasFactory<CoachProfileFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'slug',
        'display_name',
        'headline',
        'bio',
        'location',
        'location_province_code',
        'location_province',
        'location_city_code',
        'location_city',
        'years_experience',
        'accepts_online_sessions',
        'booking_mode',
        'profile_photo_path',
        'status',
        'trial_started_at',
        'trial_ends_at',
        'published_at',
    ];

    protected $attributes = [
        'status' => CoachProfileStatus::Draft->value,
        'accepts_online_sessions' => false,
        'booking_mode' => BookingMode::Contact->value,
    ];

    protected $appends = [
        'profile_photo_url',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => CoachProfileStatus::class,
            'booking_mode' => BookingMode::class,
            'years_experience' => 'integer',
            'accepts_online_sessions' => 'boolean',
            'trial_started_at' => 'datetime',
            'trial_ends_at' => 'datetime',
            'expiry_alert_target_at' => 'datetime',
            'expiry_alert_days' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sports(): BelongsToMany
    {
        return $this->belongsToMany(Sport::class, 'coach_sport')->withTimestamps();
    }

    public function services(): HasMany
    {
        return $this->hasMany(CoachService::class)->ordered();
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(CoachContact::class)->ordered();
    }

    public function availability(): HasMany
    {
        return $this->hasMany(CoachAvailability::class)->ordered();
    }

    public function blockedDates(): HasMany
    {
        return $this->hasMany(CoachBlockedDate::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function dailyStats(): HasMany
    {
        return $this->hasMany(CoachProfileDailyStat::class);
    }

    public function acceptsBookings(): bool
    {
        return $this->booking_mode === BookingMode::Booking;
    }

    /**
     * The contact methods visible to the public — what shows on the profile
     * page and gates the "has a way to be contacted" publish check. A coach
     * can save a contact without publishing it (is_visible: false), so
     * hidden rows never reach either of those.
     *
     * @return array<int, array{type: string, label: string, value: string}>
     */
    public function contactChannels(): array
    {
        return $this->contacts()
            ->visible()
            ->get()
            ->filter(fn (CoachContact $contact): bool => filled($contact->value))
            ->map(fn (CoachContact $contact): array => [
                'type' => $contact->type,
                'label' => $contact->displayLabel(),
                'value' => $contact->value,
            ])
            ->values()
            ->all();
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(CoachReview::class);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(CoachSubscription::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(CoachPayment::class);
    }

    public function activeSubscription(): HasOne
    {
        return $this->hasOne(CoachSubscription::class)->active()->latest('ends_at');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', CoachProfileStatus::Published)
            ->whereNotNull('published_at');
    }

    public function scopePubliclyVisible(Builder $query): Builder
    {
        $graceCutoff = now()->subDays(app(PlatformSettings::class)->coachGraceDays());

        return $query->published()
            ->whereHas('user', function (Builder $query): void {
                $query->where('role', UserRole::Coach)
                    ->where('status', UserStatus::Active)
                    ->whereNotNull('email_verified_at');
            })
            ->where(function (Builder $query) use ($graceCutoff): void {
                $query->where('trial_ends_at', '>', $graceCutoff)
                    ->orWhereHas('subscriptions', fn (Builder $query) => $query->activeWithGrace());
            });
    }

    public function isOnTrial(): bool
    {
        return $this->trial_ends_at !== null
            && $this->trial_ends_at->isAfter(now()->subDays(app(PlatformSettings::class)->coachGraceDays()));
    }

    public function hasActiveAccess(): bool
    {
        return $this->isOnTrial() || $this->subscriptions()->activeWithGrace()->exists();
    }

    public function getProfilePhotoUrlAttribute(): ?string
    {
        return $this->profile_photo_path ? PublicUploadUrl::make($this->profile_photo_path) : null;
    }

    /**
     * @return Collection<int, string>
     */
    public function publishBlockingIssues(): Collection
    {
        $this->loadMissing(['sports:id', 'services:id,coach_profile_id,is_active']);

        return collect([
            'display_name' => filled($this->display_name) ? null : 'Add a display name.',
            'bio' => filled($this->bio) ? null : 'Add a profile bio.',
            'location' => filled($this->location) ? null : 'Add a service location.',
            'sports' => $this->sports->isNotEmpty() ? null : 'Select at least one sport.',
            'services' => $this->services->where('is_active', true)->isNotEmpty() ? null : 'Add at least one active service.',
            'contact' => $this->acceptsBookings() || $this->contactChannels() !== []
                ? null
                : 'Add at least one way for people to contact you.',
            'availability' => ! $this->acceptsBookings() || $this->availability()->active()->exists()
                ? null
                : 'Add weekly availability before accepting online bookings.',
            'subscription' => $this->hasActiveAccess() ? null : 'An active trial or approved subscription is required.',
        ])->filter()->values();
    }

    public function isPublishable(): bool
    {
        return $this->publishBlockingIssues()->isEmpty();
    }
}
