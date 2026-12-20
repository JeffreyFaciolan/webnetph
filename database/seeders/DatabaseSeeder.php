<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Safe to re-run: every seeder only creates what is missing and never
     * overwrites content edited in the CMS.
     */
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            SiteSettingsSeeder::class,
            PageSeeder::class,
        ]);
    }
}
