<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Creates the first admin from CMS_ADMIN_EMAIL / CMS_ADMIN_PASSWORD.
 * Without a password a random one is generated and printed once.
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = (string) config('cms.admin.email');

        if (User::query()->where('email', $email)->exists()) {
            $this->command?->info("Admin {$email} already exists; left unchanged.");

            return;
        }

        $password = (string) config('cms.admin.password');
        $generated = $password === '';

        if ($generated) {
            $password = Str::password(20);
        }

        $user = User::query()->create([
            'name' => (string) config('cms.admin.name'),
            'email' => $email,
            'password' => $password,
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);
        $user->forceFill(['email_verified_at' => now()])->save();

        $this->command?->warn("Created admin {$email}.".($generated ? " Generated password: {$password} (change it after signing in)." : ''));
    }
}
