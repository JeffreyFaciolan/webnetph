<?php

namespace App\Services;

use App\Models\CoachProfile;
use App\Models\CoachProfileDailyStat;
use Illuminate\Http\Request;

/**
 * Counts profile views and contact reveals per coach per day. Each visitor is
 * counted once per coach per day so refreshes don't inflate the numbers.
 */
class ProfileAnalytics
{
    public function recordView(CoachProfile $profile, Request $request): void
    {
        $this->record($profile, $request, 'views');
    }

    public function recordContactReveal(CoachProfile $profile, Request $request): void
    {
        $this->record($profile, $request, 'contact_reveals');
    }

    /**
     * @return array{views: int, contacts: int, days: array<int, array{date: string, views: int, contacts: int}>}
     */
    public function summary(CoachProfile $profile, int $days = 30): array
    {
        $since = now()->subDays($days - 1)->startOfDay();

        $rows = $profile->dailyStats()
            ->where('date', '>=', $since->toDateString())
            ->orderBy('date')
            ->get(['date', 'views', 'contact_reveals'])
            ->keyBy(fn (CoachProfileDailyStat $row): string => $row->date->toDateString());

        // Days with no activity have no row at all, so fill the gaps to keep
        // the trend chart's x-axis evenly spaced.
        $series = collect(range(0, $days - 1))
            ->map(function (int $offset) use ($since, $rows): array {
                $date = $since->copy()->addDays($offset)->toDateString();
                $row = $rows->get($date);

                return [
                    'date' => $date,
                    'views' => $row?->views ?? 0,
                    'contacts' => $row?->contact_reveals ?? 0,
                ];
            });

        return [
            'views' => (int) $series->sum('views'),
            'contacts' => (int) $series->sum('contacts'),
            'days' => $series->all(),
        ];
    }

    private function record(CoachProfile $profile, Request $request, string $column): void
    {
        if ($this->isOwner($profile, $request) || $this->alreadyCounted($profile, $request, $column)) {
            return;
        }

        $stat = CoachProfileDailyStat::query()->firstOrCreate([
            'coach_profile_id' => $profile->id,
            'date' => now()->toDateString(),
        ]);

        $stat->increment($column);
    }

    /**
     * A coach checking their own page shouldn't inflate their reach numbers.
     */
    private function isOwner(CoachProfile $profile, Request $request): bool
    {
        return $request->user()?->id === $profile->user_id;
    }

    private function alreadyCounted(CoachProfile $profile, Request $request, string $column): bool
    {
        if (! $request->hasSession()) {
            return false;
        }

        $key = "coach-stats.{$column}.{$profile->id}.".now()->toDateString();

        if ($request->session()->has($key)) {
            return true;
        }

        $request->session()->put($key, true);

        return false;
    }
}
