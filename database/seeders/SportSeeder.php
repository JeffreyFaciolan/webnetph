<?php

namespace Database\Seeders;

use App\Models\Sport;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SportSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $sports = [
            'Basketball',
            'Football',
            'Soccer',
            'Tennis',
            'Swimming',
            'Volleyball',
            'Baseball',
            'Track and Field',
            'Strength and Conditioning',
            'Boxing',
        ];

        foreach ($sports as $index => $name) {
            Sport::query()->updateOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'is_active' => true,
                    'sort_order' => $index + 1,
                ],
            );
        }
    }
}