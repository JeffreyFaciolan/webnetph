<?php

namespace App\Enums;

enum BookingStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case Declined = 'declined';
    case NoShow = 'no_show';

    /**
     * @return array<int, string>
     */
    public static function coachActionValues(): array
    {
        return [
            self::Confirmed->value,
            self::Completed->value,
            self::Declined->value,
            self::Cancelled->value,
            self::NoShow->value,
        ];
    }

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::Confirmed => 'Confirmed',
            self::Completed => 'Completed',
            self::Cancelled => 'Cancelled',
            self::Declined => 'Declined',
            self::NoShow => 'No show',
        };
    }

    public function isActiveBooking(): bool
    {
        return in_array($this, [self::Pending, self::Confirmed], true);
    }
}