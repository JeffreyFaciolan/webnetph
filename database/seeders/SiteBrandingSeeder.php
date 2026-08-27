<?php

namespace Database\Seeders;

use App\Models\SiteBranding;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class SiteBrandingSeeder extends Seeder
{
    /**
     * Seed the default public branding.
     */
    public function run(): void
    {
        SiteBranding::query()->updateOrCreate([], [
            'site_name' => 'Sports Coach Platform',
            'tagline' => 'Find coaches, compare services, and request sports training sessions.',
            'primary_color' => '#059669',
            'logo_path' => $this->copySeedAsset('logo.webp'),
            'hero_banner_path' => $this->copySeedAsset('hero-banner.png'),
        ]);
    }

    private function copySeedAsset(string $filename): ?string
    {
        $sourcePath = database_path("seeders/assets/branding/{$filename}");

        if (! File::exists($sourcePath)) {
            return null;
        }

        $targetPath = "branding/{$filename}";

        Storage::disk('public')->put($targetPath, File::get($sourcePath));

        return $targetPath;
    }
}