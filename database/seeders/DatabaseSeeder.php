<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(CmsAccessSeeder::class);
        $this->call(SportSeeder::class);
        $this->call(SubscriptionSeeder::class);
        $this->call(UserSeeder::class);
        $this->call(SiteBrandingSeeder::class);
        $this->call(ContentPageSeeder::class);
        $this->call(OjtProgramSeeder::class);
    }
}
