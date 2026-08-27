<?php

namespace App\Services;

use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Support\PlatformSettings;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

/**
 * Expands a coach's weekly availability into concrete bookable slots, taking
 * blocked dates, existing bookings, and the platform booking rules into account.
 * Times are naive app-timezone values so they match what BookingService parses.
 */
class AvailabilityService
{
    private const MAX_DAYS_SCANNED = 60;

    public function __construct(private readonly PlatformSettings $settings) {}

    /**
     * @return array<int, array{date: string, label: string, slots: array<int, array{value: string, label: string}>}>
     */
    public function openDays(CoachProfile $profile, CoachService $service): array
    {
        $windows = $profile->availability()->active()->ordered()->get()->groupBy('weekday');

        if ($windows->isEmpty()) {
            return [];
        }

        $earliest = now()->addHours($this->settings->bookingMinNoticeHours());
        $latest = now()->addDays(min($this->settings->bookingMaxAdvanceDays(), self::MAX_DAYS_SCANNED))->endOfDay();

        if ($earliest->greaterThan($latest)) {
            return [];
        }

        $blocked = $profile->blockedDates()
            ->whereBetween('blocked_date', [$earliest->toDateString(), $latest->toDateString()])
            ->pluck('blocked_date')
            ->map(fn (Carbon $date): string => $date->toDateString())
            ->flip();

        $taken = $profile->bookings()
            ->active()
            ->where('ends_at', '>', $earliest)
            ->where('starts_at', '<', $latest)
            ->get(['starts_at', 'ends_at']);

        $days = [];

        for ($cursor = $earliest->copy()->startOfDay(); $cursor->lessThanOrEqualTo($latest); $cursor->addDay()) {
            $date = $cursor->toDateString();

            if ($blocked->has($date)) {
                continue;
            }

            $slots = $this->slotsForDay($cursor, $windows->get($cursor->dayOfWeek), $service, $earliest, $latest, $taken);

            if ($slots !== []) {
                $days[] = [
                    'date' => $date,
                    'label' => $cursor->format('D, j M Y'),
                    'slots' => $slots,
                ];
            }
        }

        return $days;
    }

    /**
     * @param  \Illuminate\Support\Collection<int, \App\Models\CoachAvailability>|null  $windows
     * @param  \Illuminate\Support\Collection<int, \App\Models\Booking>  $taken
     * @return array<int, array{value: string, label: string}>
     */
    private function slotsForDay(
        CarbonInterface $day,
        $windows,
        CoachService $service,
        CarbonInterface $earliest,
        CarbonInterface $latest,
        $taken,
    ): array {
        if ($windows === null || $windows->isEmpty()) {
            return [];
        }

        $slots = [];

        foreach ($windows as $window) {
            $windowStart = $day->copy()->setTimeFromTimeString($window->starts_at);
            $windowEnd = $day->copy()->setTimeFromTimeString($window->ends_at);
            $interval = max($window->slot_interval_minutes, 5);

            for ($slot = $windowStart->copy(); $slot->lessThan($windowEnd); $slot->addMinutes($interval)) {
                $slotEnd = $slot->copy()->addMinutes($service->duration_minutes);

                if ($slotEnd->greaterThan($windowEnd) || $slot->lessThan($earliest) || $slot->greaterThan($latest)) {
                    continue;
                }

                $overlaps = $taken->contains(
                    fn ($booking): bool => $booking->starts_at->lessThan($slotEnd) && $booking->ends_at->greaterThan($slot)
                );

                if ($overlaps) {
                    continue;
                }

                $slots[] = [
                    'value' => $slot->format('Y-m-d\TH:i'),
                    'label' => $slot->format('g:i A'),
                ];
            }
        }

        usort($slots, fn (array $a, array $b): int => strcmp($a['value'], $b['value']));

        return array_values(array_unique($slots, SORT_REGULAR));
    }
}
