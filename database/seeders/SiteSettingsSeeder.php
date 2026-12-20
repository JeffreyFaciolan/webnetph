<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use App\Support\SiteSettings;
use Illuminate\Database\Seeder;

/**
 * Clearly labelled placeholders for company details. Replace them in
 * Admin → Site settings. Existing values are never overwritten.
 */
class SiteSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $placeholders = [
            'company_name' => '[Company Name]',
            'tagline' => '[Company tagline — replace in Site settings]',
            'default_meta_description' => '[One-sentence description of the company for search results — replace in Site settings]',
            'contact_email' => null,
            'contact_phone' => '[Phone number]',
            'address' => '[Street address, City, Country]',
            'business_hours' => '[Business hours]',
            'footer_text' => '[Short company description for the footer — replace in Site settings]',
            'inquiry_recipient_email' => config('mail.admin_address'),
        ];

        foreach ($placeholders as $key => $value) {
            SiteSetting::query()->firstOrCreate(['key' => $key], ['value' => $value]);
        }

        app(SiteSettings::class)->flush();
    }
}
