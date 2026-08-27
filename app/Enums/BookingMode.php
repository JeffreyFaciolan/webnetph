<?php

namespace App\Enums;

enum BookingMode: string
{
    case Contact = 'contact';
    case Booking = 'booking';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function label(): string
    {
        return match ($this) {
            self::Contact => 'Direct contact',
            self::Booking => 'Online booking',
        };
    }
}
