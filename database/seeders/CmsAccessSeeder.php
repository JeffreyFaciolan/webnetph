<?php

namespace Database\Seeders;

use App\Models\CmsModule;
use App\Models\CmsRole;
use Illuminate\Database\Seeder;

class CmsAccessSeeder extends Seeder
{
    /**
     * Seed the CMS roles and assignable modules.
     */
    public function run(): void
    {
        CmsRole::query()->updateOrCreate(
            ['slug' => CmsRole::SLUG_ADMIN],
            [
                'name' => 'Admin',
                'description' => 'Full system access, including user roles and module assignments.',
                'is_system' => true,
            ],
        );

        CmsRole::query()->updateOrCreate(
            ['slug' => CmsRole::SLUG_CONTENT_MANAGER],
            [
                'name' => 'Content Manager',
                'description' => 'Limited CMS access based on the modules assigned by an admin.',
                'is_system' => true,
            ],
        );

        $modules = [
            CmsModule::SLUG_OJT_PROGRAMS => ['OJT Programs', 'Create and maintain OJT program offerings.'],
            CmsModule::SLUG_INQUIRIES => ['Inquiries', 'Review and respond to student or customer inquiries.'],
            CmsModule::SLUG_CONTENT_PAGES => ['Content Pages', 'Maintain public pages and homepage copy.'],
            CmsModule::SLUG_BRANDING => ['Branding', 'Manage public logo, site name, tagline, and primary color.'],
            CmsModule::SLUG_USERS => ['Users', 'Manage users, roles, and content manager module access.'],
        ];

        $sortOrder = 1;

        foreach ($modules as $slug => [$name, $description]) {
            CmsModule::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'description' => $description,
                    'sort_order' => $sortOrder,
                    'is_active' => true,
                ],
            );

            $sortOrder++;
        }
    }
}