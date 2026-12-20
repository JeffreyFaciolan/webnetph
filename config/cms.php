<?php

return [

    /*
    | Add <meta name="robots" content="noindex"> and disallow crawling in
    | robots.txt whenever APP_ENV is not "production", so staging copies are
    | never indexed.
    */
    'noindex_non_production' => env('CMS_NOINDEX_NON_PRODUCTION', true),

    'media' => [
        // Kilobytes.
        'max_upload_size' => (int) env('CMS_MEDIA_MAX_KB', 5120),
        'max_dimension' => 5000,
        'allowed_extensions' => ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        // Responsive copies generated on upload (only widths smaller than the original).
        'variant_widths' => [480, 960, 1600],
    ],

    // First admin account, used only by `php artisan db:seed` (AdminUserSeeder).
    'admin' => [
        'name' => env('CMS_ADMIN_NAME', 'Site Administrator'),
        'email' => env('CMS_ADMIN_EMAIL', 'admin@example.com'),
        'password' => env('CMS_ADMIN_PASSWORD'),
    ],

    'inquiries' => [
        // Submissions faster than this (seconds after the form loaded) are treated as bots.
        'min_seconds_to_submit' => (int) env('CMS_INQUIRY_MIN_SECONDS', 3),
        'per_minute' => 3,
        'per_day' => 20,
    ],

];
