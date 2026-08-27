<?php

namespace Database\Seeders;

use App\Models\OjtProgram;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class OjtProgramSeeder extends Seeder
{
    /**
     * Seed a few published OJT programs for the public inquiry page.
     */
    public function run(): void
    {
        $adminId = User::query()->where('email', 'test@example.com')->value('id');

        OjtProgram::query()
            ->whereIn('slug', [
                'web-development-ojt-program',
                'digital-marketing-ojt-program',
                'administrative-support-ojt-program',
            ])
            ->delete();

        $programs = [
            [
                'title' => 'Stewardess OJT Program',
                'slug' => 'stewardess-ojt-program',
                'summary' => 'Customer service, passenger assistance, grooming standards, and cabin service readiness training.',
                'description' => 'Students learn professional service routines for aviation-facing roles, including passenger handling, hospitality etiquette, safety awareness, documentation, and supervised front-line communication tasks.',
                'duration' => '300 to 600 hours',
                'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
                'requirements' => 'Good communication skills, professional grooming, service-oriented attitude, and willingness to follow aviation workplace standards.',
                'image_asset' => 'stewardess.png',
            ],
            [
                'title' => 'Hotel Management OJT Program',
                'slug' => 'hotel-management-ojt-program',
                'summary' => 'Practical exposure to front office, housekeeping coordination, guest service, and hotel operations.',
                'description' => 'Students train with supervised hotel management workflows such as guest reception, reservations support, room status coordination, service recovery, event assistance, and daily operations reporting.',
                'duration' => '300 to 600 hours',
                'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
                'requirements' => 'Hospitality or tourism background, courteous communication, organized work habits, and basic computer literacy.',
                'image_asset' => 'hotel-management.png',
            ],
            [
                'title' => 'Airport Operations OJT Program',
                'slug' => 'airport-operations-ojt-program',
                'summary' => 'Airport service training covering passenger flow, ground coordination, check-in support, and terminal operations.',
                'description' => 'Students assist with supervised airport operations tasks, including passenger guidance, queue coordination, check-in area support, baggage process awareness, terminal documentation, and coordination with service teams.',
                'duration' => '300 to 600 hours',
                'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
                'requirements' => 'Interest in aviation operations, strong attention to detail, clear communication, and ability to work in a fast-paced service environment.',
                'image_asset' => 'airport-operations.png',
            ],
        ];

        foreach ($programs as $program) {
            $imageAsset = $program['image_asset'];
            unset($program['image_asset']);

            $imagePath = $this->copySeedAsset($imageAsset);

            $ojtProgram = OjtProgram::query()->updateOrCreate(
                ['slug' => $program['slug']],
                [
                    ...$program,
                    'image_path' => $imagePath,
                    'is_published' => true,
                    'published_at' => now(),
                    'created_by' => $adminId,
                    'updated_by' => $adminId,
                ],
            );

            if ($imagePath === null) {
                continue;
            }

            $ojtProgram->images()->updateOrCreate(
                ['path' => $imagePath],
                [
                    'is_primary' => true,
                    'sort_order' => 0,
                ],
            );

            $ojtProgram->images()
                ->where('path', '!=', $imagePath)
                ->where('is_primary', true)
                ->update(['is_primary' => false]);
        }
    }

    private function copySeedAsset(string $filename): ?string
    {
        $sourcePath = database_path("seeders/assets/ojt-programs/{$filename}");

        if (! File::exists($sourcePath)) {
            return null;
        }

        $targetPath = "ojt-programs/{$filename}";

        Storage::disk('public')->put($targetPath, File::get($sourcePath));

        return $targetPath;
    }
}