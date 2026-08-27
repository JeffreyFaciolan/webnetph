<?php

use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\OjtProgram;
use App\Models\OjtProgramImage;
use App\Models\User;
use Database\Seeders\CmsAccessSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

function ojtProgramManagerWithModule(string $moduleSlug = CmsModule::SLUG_OJT_PROGRAMS): User
{
    $managerRole = CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();
    $module = CmsModule::query()->where('slug', $moduleSlug)->firstOrFail();
    $manager = User::factory()->create(['cms_role_id' => $managerRole->id]);

    $manager->cmsModules()->attach($module->id);

    return $manager;
}

test('authorized user can create a published ojt program with multiple images', function () {
    Storage::fake('public');

    $manager = ojtProgramManagerWithModule();

    $this->actingAs($manager)
        ->post(route('admin.programs.store'), [
            'title' => 'Accounting OJT Program',
            'slug' => 'accounting-ojt-program',
            'summary' => 'Accounting workflow exposure.',
            'description' => 'Students help with supervised accounting support tasks.',
            'duration' => '300 hours',
            'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
            'requirements' => 'Basic accounting subjects.',
            'images' => [
                UploadedFile::fake()->image('accounting-main.jpg', 1200, 675),
                UploadedFile::fake()->image('accounting-office.jpg', 1200, 675),
            ],
            'is_published' => true,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $program = OjtProgram::query()->where('slug', 'accounting-ojt-program')->firstOrFail();
    $program->load('images');

    expect($program->is_published)->toBeTrue()
        ->and($program->published_at)->not->toBeNull()
        ->and($program->created_by)->toBe($manager->id)
        ->and($program->updated_by)->toBe($manager->id)
        ->and($program->images)->toHaveCount(2)
        ->and($program->images->where('is_primary', true))->toHaveCount(1)
        ->and($program->image_url)->toBe($program->images->firstWhere('is_primary', true)->image_url);

    $program->images->each(fn (OjtProgramImage $image) => Storage::disk('public')->assertExists($image->path));
});

test('authorized user can update and unpublish an ojt program', function () {
    $manager = ojtProgramManagerWithModule();
    $program = OjtProgram::query()->create([
        'title' => 'Draft Program',
        'slug' => 'draft-program',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
        'is_published' => true,
        'published_at' => now(),
    ]);

    $this->actingAs($manager)
        ->put(route('admin.programs.update', $program), [
            'title' => 'Updated Program',
            'slug' => 'updated-program',
            'summary' => 'Updated summary.',
            'description' => 'Updated description.',
            'duration' => '400 hours',
            'delivery_mode' => OjtProgram::DELIVERY_HYBRID,
            'requirements' => 'Updated requirements.',
            'is_published' => false,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $program->refresh();

    expect($program->title)->toBe('Updated Program')
        ->and($program->slug)->toBe('updated-program')
        ->and($program->delivery_mode)->toBe(OjtProgram::DELIVERY_HYBRID)
        ->and($program->is_published)->toBeFalse()
        ->and($program->published_at)->toBeNull()
        ->and($program->updated_by)->toBe($manager->id);
});

test('authorized user can select the main program image', function () {
    $manager = ojtProgramManagerWithModule();
    $program = OjtProgram::query()->create([
        'title' => 'Image Program',
        'slug' => 'image-program',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
    ]);
    $firstImage = $program->images()->create([
        'path' => 'ojt-programs/first.jpg',
        'is_primary' => true,
        'sort_order' => 1,
    ]);
    $secondImage = $program->images()->create([
        'path' => 'ojt-programs/second.jpg',
        'is_primary' => false,
        'sort_order' => 2,
    ]);

    $this->actingAs($manager)
        ->put(route('admin.programs.update', $program), [
            'title' => 'Image Program',
            'slug' => 'image-program',
            'summary' => 'Summary.',
            'description' => 'Description.',
            'duration' => '300 hours',
            'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
            'requirements' => 'Requirements.',
            'primary_image_id' => $secondImage->id,
            'is_published' => false,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($firstImage->refresh()->is_primary)->toBeFalse()
        ->and($secondImage->refresh()->is_primary)->toBeTrue();
});

test('authorized user can delete a program gallery image', function () {
    Storage::fake('public');

    $manager = ojtProgramManagerWithModule();
    $program = OjtProgram::query()->create([
        'title' => 'Gallery Program',
        'slug' => 'gallery-program',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
    ]);
    Storage::disk('public')->put('ojt-programs/main.jpg', 'main');
    Storage::disk('public')->put('ojt-programs/second.jpg', 'second');
    $mainImage = $program->images()->create([
        'path' => 'ojt-programs/main.jpg',
        'is_primary' => true,
        'sort_order' => 1,
    ]);
    $secondImage = $program->images()->create([
        'path' => 'ojt-programs/second.jpg',
        'is_primary' => false,
        'sort_order' => 2,
    ]);

    $this->actingAs($manager)
        ->delete(route('admin.programs.images.destroy', [$program, $mainImage]))
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('ojt_program_images', [
        'id' => $mainImage->id,
    ]);
    Storage::disk('public')->assertMissing('ojt-programs/main.jpg');

    expect($secondImage->refresh()->is_primary)->toBeTrue();
});

test('authorized user can delete an ojt program and its images', function () {
    Storage::fake('public');

    $manager = ojtProgramManagerWithModule();
    $program = OjtProgram::query()->create([
        'title' => 'Delete Program',
        'slug' => 'delete-program',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
    ]);
    Storage::disk('public')->put('ojt-programs/delete.jpg', 'delete');
    $program->images()->create([
        'path' => 'ojt-programs/delete.jpg',
        'is_primary' => true,
        'sort_order' => 1,
    ]);

    $this->actingAs($manager)
        ->delete(route('admin.programs.destroy', $program))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $this->assertDatabaseMissing('ojt_programs', [
        'id' => $program->id,
    ]);
    Storage::disk('public')->assertMissing('ojt-programs/delete.jpg');
});

test('content manager without ojt programs module cannot manage programs', function () {
    $manager = ojtProgramManagerWithModule(CmsModule::SLUG_CONTENT_PAGES);

    $this->actingAs($manager)
        ->post(route('admin.programs.store'), [
            'title' => 'Blocked Program',
            'slug' => 'blocked-program',
            'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
            'is_published' => false,
        ])
        ->assertForbidden();
});
