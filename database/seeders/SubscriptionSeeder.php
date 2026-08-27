<?php

namespace Database\Seeders;

use App\Models\PlatformPaymentMethod;
use App\Models\SubscriptionPlan;
use Illuminate\Database\Seeder;

class SubscriptionSeeder extends Seeder
{
    public function run(): void
    {
        collect([
            [
                'name' => 'Starter Monthly',
                'slug' => 'starter-monthly',
                'description' => 'Keep a public coach profile active for one month while accepting bookings and reviews.',
                'price' => 499,
                'duration_days' => 30,
                'sort_order' => 1,
            ],
            [
                'name' => 'Coach Quarterly',
                'slug' => 'coach-quarterly',
                'description' => 'Three months of platform access for active independent coaches.',
                'price' => 1299,
                'duration_days' => 90,
                'sort_order' => 2,
            ],
            [
                'name' => 'Coach Annual',
                'slug' => 'coach-annual',
                'description' => 'One year of access with the best value for established coaching services.',
                'price' => 4999,
                'duration_days' => 365,
                'sort_order' => 3,
            ],
        ])->each(fn (array $plan) => SubscriptionPlan::query()->updateOrCreate(
            ['slug' => $plan['slug']],
            [
                ...$plan,
                'is_active' => true,
            ],
        ));

        collect([
            [
                'name' => 'Bank Transfer',
                'slug' => 'bank-transfer',
                'account_name' => 'Sports Coach Platform',
                'account_number' => '000-123-456-789',
                'instructions' => 'Transfer the exact plan amount, then upload a screenshot or PDF receipt with your reference number.',
                'sort_order' => 1,
            ],
            [
                'name' => 'GCash',
                'slug' => 'gcash',
                'account_name' => 'Sports Coach Platform',
                'account_number' => '0917-000-0000',
                'instructions' => 'Send the exact plan amount and upload the transfer receipt after payment.',
                'sort_order' => 2,
            ],
        ])->each(fn (array $method) => PlatformPaymentMethod::query()->updateOrCreate(
            ['slug' => $method['slug']],
            [
                ...$method,
                'is_active' => true,
            ],
        ));
    }
}
