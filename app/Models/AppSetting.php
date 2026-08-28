<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppSetting extends Model
{
    /** @use HasFactory<\Database\Factories\AppSettingFactory> */
    use HasFactory;

    public const KEY_ADMIN_ALERT_EMAIL = 'platform.admin_alert_email';

    public const KEY_CURRENCY = 'platform.currency';

    public const KEY_LOCALE = 'platform.locale';

    public const KEY_TIMEZONE = 'platform.timezone';

    public const KEY_DATE_FORMAT = 'platform.date_format';

    public const KEY_BOOKING_MIN_NOTICE_HOURS = 'bookings.min_notice_hours';

    public const KEY_BOOKING_MAX_ADVANCE_DAYS = 'bookings.max_advance_days';

    public const KEY_BOOKING_CANCEL_CUTOFF_HOURS = 'bookings.cancel_cutoff_hours';

    public const KEY_COACH_TRIAL_DAYS = 'coaches.trial_days';

    public const KEY_COACH_GRACE_DAYS = 'coaches.grace_days';

    public const KEY_REVIEW_AUTO_APPROVE = 'reviews.auto_approve';

    public const KEY_REVIEW_FLAG_RATING = 'reviews.flag_rating_at_or_below';

    protected $fillable = [
        'key',
        'value',
        'updated_by',
    ];

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public static function value(string $key, ?string $default = null): ?string
    {
        return self::query()->where('key', $key)->value('value') ?? $default;
    }

    public static function setValue(string $key, ?string $value, ?int $updatedBy = null): self
    {
        return self::query()->updateOrCreate(
            ['key' => $key],
            [
                'value' => $value,
                'updated_by' => $updatedBy,
            ],
        );
    }
}