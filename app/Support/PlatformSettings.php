<?php

namespace App\Support;

use App\Models\AppSetting;

/**
 * Typed accessor over the `app_settings` key/value store. Registered as a
 * singleton, so the whole table is read once per request and every consumer
 * gets consistent values without repeating defaults.
 */
class PlatformSettings
{
    public const DATE_FORMATS = ['short', 'medium', 'long'];

    /**
     * @var array<string, string|null>|null
     */
    private ?array $values = null;

    /**
     * @return array<string, string|int|bool|null>
     */
    public function defaults(): array
    {
        return [
            AppSetting::KEY_INQUIRY_ADMIN_EMAIL => config('mail.inquiries.admin_address'),
            AppSetting::KEY_CURRENCY => 'PHP',
            AppSetting::KEY_LOCALE => 'en-PH',
            AppSetting::KEY_TIMEZONE => 'Asia/Manila',
            AppSetting::KEY_DATE_FORMAT => 'medium',
            AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 12,
            AppSetting::KEY_BOOKING_MAX_ADVANCE_DAYS => 90,
            AppSetting::KEY_BOOKING_CANCEL_CUTOFF_HOURS => 24,
            AppSetting::KEY_COACH_TRIAL_DAYS => 30,
            AppSetting::KEY_COACH_GRACE_DAYS => 0,
            AppSetting::KEY_REVIEW_AUTO_APPROVE => false,
            AppSetting::KEY_REVIEW_FLAG_RATING => 2,
        ];
    }

    public function currency(): string
    {
        return $this->string(AppSetting::KEY_CURRENCY);
    }

    public function locale(): string
    {
        return $this->string(AppSetting::KEY_LOCALE);
    }

    public function timezone(): string
    {
        return $this->string(AppSetting::KEY_TIMEZONE);
    }

    public function dateFormat(): string
    {
        $format = $this->string(AppSetting::KEY_DATE_FORMAT);

        return in_array($format, self::DATE_FORMATS, true) ? $format : 'medium';
    }

    /**
     * Recipient for inbound inquiry and payment-review alerts.
     */
    public function adminEmail(): ?string
    {
        return $this->raw(AppSetting::KEY_INQUIRY_ADMIN_EMAIL);
    }

    public function inquiryAdminEmail(): ?string
    {
        return $this->adminEmail();
    }

    public function bookingMinNoticeHours(): int
    {
        return $this->integer(AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS);
    }

    public function bookingMaxAdvanceDays(): int
    {
        return $this->integer(AppSetting::KEY_BOOKING_MAX_ADVANCE_DAYS);
    }

    public function bookingCancelCutoffHours(): int
    {
        return $this->integer(AppSetting::KEY_BOOKING_CANCEL_CUTOFF_HOURS);
    }

    public function coachTrialDays(): int
    {
        return $this->integer(AppSetting::KEY_COACH_TRIAL_DAYS);
    }

    public function coachGraceDays(): int
    {
        return $this->integer(AppSetting::KEY_COACH_GRACE_DAYS);
    }

    public function reviewAutoApprove(): bool
    {
        return $this->boolean(AppSetting::KEY_REVIEW_AUTO_APPROVE);
    }

    /**
     * Ratings at or below this value are held for moderation even when
     * auto-approval is on. Zero disables the guard.
     */
    public function reviewFlagRating(): int
    {
        return $this->integer(AppSetting::KEY_REVIEW_FLAG_RATING);
    }

    /**
     * The subset the frontend needs for consistent money and date rendering.
     *
     * @return array<string, string>
     */
    public function forFrontend(): array
    {
        return [
            'currency' => $this->currency(),
            'locale' => $this->locale(),
            'timezone' => $this->timezone(),
            'date_format' => $this->dateFormat(),
        ];
    }

    /**
     * @return array<string, string|int|bool|null>
     */
    public function all(): array
    {
        $resolved = [];

        foreach ($this->defaults() as $key => $default) {
            $resolved[$key] = match (true) {
                is_bool($default) => $this->boolean($key),
                is_int($default) => $this->integer($key),
                default => $this->raw($key),
            };
        }

        return $resolved;
    }

    /**
     * @param  array<string, string|int|bool|null>  $values
     */
    public function put(array $values, ?int $updatedBy = null): void
    {
        foreach ($values as $key => $value) {
            if (! array_key_exists($key, $this->defaults())) {
                continue;
            }

            AppSetting::setValue($key, $this->serialize($value), $updatedBy);
        }

        $this->values = null;
    }

    private function serialize(string|int|bool|null $value): ?string
    {
        return match (true) {
            is_bool($value) => $value ? '1' : '0',
            $value === null => null,
            default => (string) $value,
        };
    }

    private function raw(string $key): ?string
    {
        $this->values ??= AppSetting::query()->pluck('value', 'key')->all();

        $value = $this->values[$key] ?? null;

        if ($value !== null && $value !== '') {
            return $value;
        }

        $default = $this->defaults()[$key] ?? null;

        return $default === null ? null : $this->serialize($default);
    }

    private function string(string $key): string
    {
        return (string) ($this->raw($key) ?? '');
    }

    private function integer(string $key): int
    {
        return (int) $this->raw($key);
    }

    private function boolean(string $key): bool
    {
        return filter_var($this->raw($key), FILTER_VALIDATE_BOOLEAN);
    }
}
