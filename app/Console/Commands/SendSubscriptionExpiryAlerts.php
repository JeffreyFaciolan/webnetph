<?php

namespace App\Console\Commands;

use App\Models\CoachProfile;
use App\Notifications\SubscriptionExpiring;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class SendSubscriptionExpiryAlerts extends Command
{
    /**
     * Days before expiry that trigger a reminder. Zero is the "already expired" notice.
     */
    private const MILESTONES = [7, 3, 1, 0];

    private const EXPIRED_GRACE_DAYS = 3;

    protected $signature = 'coaches:send-expiry-alerts';

    protected $description = 'Email coaches whose trial or subscription is about to end, or has just ended';

    public function handle(): int
    {
        $sent = 0;

        CoachProfile::query()
            ->with(['user', 'subscriptions'])
            ->whereHas('user')
            ->chunkById(100, function (Collection $profiles) use (&$sent): void {
                foreach ($profiles as $profile) {
                    $sent += $this->sendAlert($profile) ? 1 : 0;
                }
            });

        $this->info("Sent {$sent} expiry alert(s).");

        return self::SUCCESS;
    }

    private function sendAlert(CoachProfile $profile): bool
    {
        [$endsAt, $isTrial] = $this->accessWindow($profile);

        if ($endsAt === null) {
            return false;
        }

        $daysLeft = (int) floor(now()->diffInDays($endsAt, absolute: false));

        // Don't chase coaches who lapsed long ago, only the fresh expiries.
        if ($daysLeft < -self::EXPIRED_GRACE_DAYS) {
            return false;
        }

        $milestone = $this->milestoneFor($daysLeft);

        if ($milestone === null || $this->alreadySent($profile, $endsAt, $milestone)) {
            return false;
        }

        $profile->user->notify(new SubscriptionExpiring($profile, $endsAt, max($daysLeft, 0), $isTrial));

        $profile->forceFill([
            'expiry_alert_target_at' => $endsAt,
            'expiry_alert_days' => $milestone,
        ])->save();

        return true;
    }

    /**
     * The most recent paid subscription always wins over the trial window.
     *
     * @return array{0: ?Carbon, 1: bool}
     */
    private function accessWindow(CoachProfile $profile): array
    {
        $latestSubscription = $profile->subscriptions->sortByDesc('ends_at')->first();

        if ($latestSubscription?->ends_at !== null) {
            return [$latestSubscription->ends_at, false];
        }

        return [$profile->trial_ends_at, true];
    }

    private function milestoneFor(int $daysLeft): ?int
    {
        if ($daysLeft <= 0) {
            return 0;
        }

        return in_array($daysLeft, self::MILESTONES, true) ? $daysLeft : null;
    }

    private function alreadySent(CoachProfile $profile, Carbon $endsAt, int $milestone): bool
    {
        return $profile->expiry_alert_target_at?->equalTo($endsAt) === true
            && $profile->expiry_alert_days !== null
            && $profile->expiry_alert_days <= $milestone;
    }
}
