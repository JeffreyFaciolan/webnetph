<?php

use App\Enums\ContentStatus;
use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\User;

beforeEach(function () {
    $this->editor = User::factory()->editor()->create();
});

function productPayload(ProductCategory $category, array $overrides = []): array
{
    return [
        'product_category_id' => $category->id,
        'type' => 'service',
        'title' => 'Managed Hosting',
        'slug' => '',
        'summary' => 'Placeholder summary.',
        'body' => "## Heading\n\nBody text.",
        'is_featured' => false,
        'gallery_ids' => [],
        'status' => 'draft',
        'published_at' => null,
        ...$overrides,
    ];
}

test('editors can create a draft product with a generated slug', function () {
    $category = ProductCategory::factory()->published()->create();

    $this->actingAs($this->editor)
        ->post(route('admin.products.store'), productPayload($category))
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $product = Product::query()->sole();
    expect($product->slug)->toBe('managed-hosting')
        ->and($product->status)->toBe(ContentStatus::Draft)
        ->and($product->created_by)->toBe($this->editor->id);

    $this->get($product->publicUrl())->assertNotFound();
});

test('slugs stay unique', function () {
    $category = ProductCategory::factory()->published()->create();
    Product::factory()->create(['slug' => 'managed-hosting']);

    $this->actingAs($this->editor)->post(route('admin.products.store'), productPayload($category));

    expect(Product::query()->latest('id')->first()->slug)->toBe('managed-hosting-2');
});

test('editors can publish now, schedule, and unpublish', function () {
    $project = Project::factory()->draft()->create();

    $this->actingAs($this->editor)->post(route('admin.content.publish', ['type' => 'projects', 'id' => $project->id]))->assertRedirect();
    expect($project->fresh()->isLive())->toBeTrue();

    $this->actingAs($this->editor)->post(route('admin.content.unpublish', ['type' => 'projects', 'id' => $project->id]))->assertRedirect();
    expect($project->fresh()->isLive())->toBeFalse();

    $this->actingAs($this->editor)->post(route('admin.content.publish', ['type' => 'projects', 'id' => $project->id]), ['published_at' => now()->addDays(3)->toDateTimeString()]);
    $project->refresh();
    expect($project->status)->toBe(ContentStatus::Published)
        ->and($project->isLive())->toBeFalse()
        ->and($project->publication_state)->toBe('scheduled');
});

test('editors can reorder items', function () {
    [$first, $second, $third] = Partner::factory()->count(3)->published()->create();

    $this->actingAs($this->editor)
        ->post(route('admin.content.reorder', ['type' => 'partners']), ['ids' => [$third->id, $first->id, $second->id]])
        ->assertRedirect();

    expect(Partner::query()->ordered()->pluck('id')->all())->toBe([$third->id, $first->id, $second->id]);
});

test('editors can update a product and keep it published', function () {
    $product = Product::factory()->published()->create();

    $this->actingAs($this->editor)
        ->put(route('admin.products.update', $product), productPayload($product->category, [
            'title' => 'Renamed',
            'slug' => $product->slug,
            'status' => 'published',
            'published_at' => $product->published_at->format('Y-m-d\TH:i'),
        ]))
        ->assertSessionHasNoErrors();

    expect($product->fresh()->title)->toBe('Renamed')
        ->and($product->fresh()->isLive())->toBeTrue()
        ->and($product->fresh()->updated_by)->toBe($this->editor->id);
});

test('categories that still contain products cannot be deleted', function () {
    $product = Product::factory()->create();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('admin.categories.destroy', $product->category))
        ->assertSessionHas('error');

    expect($product->category->fresh())->not->toBeNull();
});

test('page sections are validated against the template schema and stored', function () {
    $page = Page::factory()->system(Page::KEY_ABOUT, Page::TEMPLATE_ABOUT)->published()->create(['sections' => []]);

    $this->actingAs($this->editor)
        ->put(route('admin.pages.update', $page), [
            'title' => 'About Us',
            'slug' => 'something-else',
            'summary' => null,
            'sections' => [
                'story' => ['heading' => 'Our story', 'body' => 'Placeholder story text.'],
                'unknown_section' => ['heading' => 'Should be dropped'],
            ],
            'status' => 'published',
            'published_at' => now()->subDay()->format('Y-m-d\TH:i'),
        ])
        ->assertSessionHasNoErrors();

    $page->refresh();
    expect($page->slug)->toBe(Page::KEY_ABOUT)
        ->and($page->sections['story']['heading'])->toBe('Our story')
        ->and($page->sections)->not->toHaveKey('unknown_section');
});

test('the dashboard lists content awaiting publication', function () {
    Product::factory()->draft()->create(['title' => 'Unfinished product']);

    $this->actingAs($this->editor)
        ->get('/admin')
        ->assertInertia(fn ($page) => $page->component('admin/dashboard')->where('awaiting.0.title', 'Unfinished product'));
});
