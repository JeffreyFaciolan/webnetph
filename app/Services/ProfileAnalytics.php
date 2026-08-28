<?php

namespace App\Services;

use App\Models\CoachProfile;
use App\Models\CoachProfileDailyStat;
use Illuminate\Database\QueryException;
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

        $stat = $this->findOrCreateTodaysStat($profile);
        $stat->increment($column);
    }

    /**
     * firstOrCreate() can't be used here: the `date` column is cast as
     * 'date', but Eloquent still serializes it with a time component
     * ('Y-m-d 00:00:00') on insert, while a plain 'Y-m-d' string passed to
     * where() is compared as-is — so a second call for the same coach/day
     * never finds the row firstOrCreate just inserted, and tries (and
     * fails) to insert it again. whereDate() compares only the date part
     * and sidesteps that mismatch; the try/catch below is for the
     * separate, genuine case of two overlapping requests both losing that
     * lookup and racing to insert.
     */
    private function findOrCreateTodaysStat(CoachProfile $profile): CoachProfileDailyStat
    {
        $today = now()->toDateString();

        $find = fn () => CoachProfileDailyStat::query()
            ->where('coach_profile_id', $profile->id)
            ->whereDate('date', $today)
            ->first();

        $stat = $find();

        if ($stat) {
            return $stat;
        }

        try {
            return CoachProfileDailyStat::query()->create([
                'coach_profile_id' => $profile->id,
                'date' => $today,
            ]);
        } catch (QueryException $exception) {
            if ($exception->getCode() !== '23000') {
                throw $exception;
            }

            return $find() ?? throw $exception;
        }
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
