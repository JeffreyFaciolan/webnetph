<?php

namespace Database\Seeders;

use App\Enums\CoachProfileStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\CmsRole;
use App\Models\Sport;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $adminRole = CmsRole::query()
            ->where('slug', CmsRole::SLUG_ADMIN)
            ->firstOrFail();

        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'cms_role_id' => $adminRole->id,
                'role' => UserRole::Admin,
                'status' => UserStatus::Active,
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ],
        );

        $coach = User::query()->updateOrCreate(
            ['email' => 'coach@example.com'],
            [
                'role' => UserRole::Coach,
                'status' => UserStatus::Active,
                'name' => 'Demo Coach',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
                'terms_accepted_at' => now(),
            ],
        );

        $trialStartedAt = now();

        $profile = $coach->coachProfile()->updateOrCreate(
            ['user_id' => $coach->id],
            [
                'slug' => 'demo-coach',
                'display_name' => 'Demo Coach',
                'headline' => 'Strength and conditioning coach',
                'bio' => 'A starter profile for local sports coaching demos.',
                'location' => 'Local Training Center',
                'years_experience' => 6,
                'accepts_online_sessions' => true,
                'status' => CoachProfileStatus::Published,
                'published_at' => now(),
                'trial_started_at' => $trialStartedAt,
                'trial_ends_at' => $trialStartedAt->copy()->addDays(30),
            ],
        );

        $sportIds = Sport::query()
            ->whereIn('slug', ['strength-and-conditioning', 'basketball'])
            ->pluck('id')
            ->all();

        if ($sportIds !== []) {
            $profile->sports()->sync($sportIds);
        }

        $profile->services()->updateOrCreate(
            ['name' => 'Private Coaching Session'],
            [
                'description' => 'One-on-one movement, strength, and skills coaching.',
                'duration_minutes' => 60,
                'price' => 75,
                'is_active' => true,
                'sort_order' => 1,
            ],
        );

        $profile->contacts()->updateOrCreate(
            ['type' => 'phone'],
            ['value' => '555-0100', 'sort_order' => 0],
        );

        collect(range(1, 5))->each(fn (int $weekday) => $profile->availability()->updateOrCreate(
            ['weekday' => $weekday, 'starts_at' => '09:00:00', 'ends_at' => '17:00:00'],
            [
                'slot_interval_minutes' => 60,
                'is_active' => true,
            ],
        ));
    }
}