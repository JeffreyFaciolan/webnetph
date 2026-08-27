<?php

use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\OjtInquiry;
use App\Models\OjtProgram;
use App\Models\User;
use Database\Seeders\CmsAccessSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

function inquiryManagerWithModule(string $moduleSlug = CmsModule::SLUG_INQUIRIES): User
{
    $managerRole = CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();
    $module = CmsModule::query()->where('slug', $moduleSlug)->firstOrFail();
    $manager = User::factory()->create(['cms_role_id' => $managerRole->id]);

    $manager->cmsModules()->attach($module->id);

    return $manager;
}

test('authorized user can view inquiries page', function () {
    $manager = inquiryManagerWithModule();
    $program = OjtProgram::query()->create([
        'title' => 'Web Development OJT Program',
        'slug' => 'web-development-ojt-program',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
    ]);
    OjtInquiry::query()->create([
        'ojt_program_id' => $program->id,
        'full_name' => 'Maria Santos',
        'email' => 'maria@example.com',
        'school' => 'City College',
        'course' => 'BSIT',
        'status' => OjtInquiry::STATUS_PENDING,
    ]);

    $this->actingAs($manager)
        ->get(route('admin.inquiries.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/inquiries')
            ->where('summary.total', 1)
            ->where('summary.pending', 1)
            ->has('inquiries.data', 1)
            ->where('inquiries.data.0.full_name', 'Maria Santos')
            ->where('inquiries.data.0.program.title', 'Web Development OJT Program'));
});

test('authorized user can filter inquiries by status and search', function () {
    $manager = inquiryManagerWithModule();
    OjtInquiry::query()->create([
        'full_name' => 'Pending Student',
        'email' => 'pending@example.com',
        'school' => 'North School',
        'status' => OjtInquiry::STATUS_PENDING,
    ]);
    OjtInquiry::query()->create([
        'full_name' => 'Closed Student',
        'email' => 'closed@example.com',
        'school' => 'South School',
        'status' => OjtInquiry::STATUS_CLOSED,
    ]);

    $this->actingAs($manager)
        ->get(route('admin.inquiries.index', [
            'status' => OjtInquiry::STATUS_PENDING,
            'search' => 'North',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.status', OjtInquiry::STATUS_PENDING)
            ->where('filters.search', 'North')
            ->has('inquiries.data', 1)
            ->where('inquiries.data.0.full_name', 'Pending Student'));
});

test('authorized user can update inquiry status', function () {
    $manager = inquiryManagerWithModule();
    $inquiry = OjtInquiry::query()->create([
        'full_name' => 'Response Needed',
        'email' => 'response@example.com',
        'status' => OjtInquiry::STATUS_PENDING,
    ]);

    $this->actingAs($manager)
        ->put(route('admin.inquiries.update', $inquiry), [
            'status' => OjtInquiry::STATUS_RESPONDED,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $inquiry->refresh();

    expect($inquiry->status)->toBe(OjtInquiry::STATUS_RESPONDED)
        ->and($inquiry->assigned_to)->toBe($manager->id)
        ->and($inquiry->responded_at)->not->toBeNull();

    $this->actingAs($manager)
        ->put(route('admin.inquiries.update', $inquiry), [
            'status' => OjtInquiry::STATUS_IN_REVIEW,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($inquiry->refresh()->status)->toBe(OjtInquiry::STATUS_IN_REVIEW)
        ->and($inquiry->responded_at)->toBeNull();
});

test('content manager without inquiries module cannot manage inquiries', function () {
    $manager = inquiryManagerWithModule(CmsModule::SLUG_CONTENT_PAGES);
    $inquiry = OjtInquiry::query()->create([
        'full_name' => 'Blocked Student',
        'email' => 'blocked@example.com',
    ]);

    $this->actingAs($manager)
        ->get(route('admin.inquiries.index'))
        ->assertForbidden();

    $this->actingAs($manager)
        ->put(route('admin.inquiries.update', $inquiry), [
            'status' => OjtInquiry::STATUS_RESPONDED,
        ])
        ->assertForbidden();
});
