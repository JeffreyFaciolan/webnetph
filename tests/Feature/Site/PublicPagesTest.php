<?php

use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('all seeded public pages render', function (string $uri, string $component) {
    $this->get($uri)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['/', 'site/home'],
    ['/about', 'site/about'],
    ['/products-and-services', 'site/offerings/index'],
    ['/portfolio', 'site/portfolio/index'],
    ['/partners', 'site/partners'],
    ['/contact', 'site/contact'],
    ['/privacy-policy', 'site/page'],
    ['/terms', 'site/page'],
]);

test('home page renders even before any content exists', function () {
    Page::query()->delete();

    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->component('site/home'));
});

test('published products and projects render on their detail pages', function () {
    $product = Product::factory()->published()->create();
    $project = Project::factory()->published()->create();

    $this->get($product->publicUrl())
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('site/offerings/show')->where('product.title', $product->title));

    $this->get(route('portfolio.show', $project))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('site/portfolio/show')->where('project.title', $project->title));
});

test('draft and scheduled content is never public', function (string $state) {
    $category = ProductCategory::factory()->{$state}()->create();
    $product = Product::factory()->{$state}()->create();
    $project = Project::factory()->{$state}()->create();
    $page = Page::factory()->{$state}()->create();

    $this->get(route('offerings.category', $category))->assertNotFound();
    $this->get($product->publicUrl())->assertNotFound();
    $this->get(route('portfolio.show', $project))->assertNotFound();
    $this->get(route('pages.show', $page))->assertNotFound();
})->with(['draft', 'scheduled']);

test('a published product inside an unpublished category is hidden', function () {
    $product = Product::factory()->published()->for(ProductCategory::factory()->draft(), 'category')->create();

    $this->get($product->publicUrl())->assertNotFound();
    $this->get('/products-and-services')->assertInertia(fn (Assert $page) => $page->where('categories', []));
});

test('listings only include live items', function () {
    $live = Project::factory()->published()->create(['title' => 'Live project']);
    Project::factory()->draft()->create(['title' => 'Draft project']);
    Project::factory()->scheduled()->create(['title' => 'Scheduled project']);
    Partner::factory()->published()->create(['name' => 'Live partner']);
    Partner::factory()->draft()->create(['name' => 'Draft partner']);

    $this->get('/portfolio')
        ->assertInertia(fn (Assert $page) => $page
            ->has('projects.data', 1)
            ->where('projects.data.0.title', $live->title));

    $this->get('/partners')->assertSee('Live partner')->assertDontSee('Draft partner');
});

test('scheduled content goes live once its publish time passes', function () {
    $project = Project::factory()->create(['status' => 'published', 'published_at' => now()->addHour()]);

    $this->get(route('portfolio.show', $project))->assertNotFound();

    $this->travel(2)->hours();

    $this->get(route('portfolio.show', $project))->assertOk();
});

test('portfolio can be searched and filtered', function () {
    Project::factory()->published()->create(['title' => 'Warehouse system', 'industry' => 'Logistics']);
    Project::factory()->published()->create(['title' => 'Clinic portal', 'industry' => 'Healthcare']);

    $this->get('/portfolio?q=warehouse')->assertInertia(fn (Assert $page) => $page->has('projects.data', 1)->where('projects.data.0.title', 'Warehouse system'));
    $this->get('/portfolio?industry=Healthcare')->assertInertia(fn (Assert $page) => $page->has('projects.data', 1)->where('projects.data.0.title', 'Clinic portal'));
});

test('non-legal pages are not reachable through the generic page route', function () {
    $this->get('/home')->assertRedirect(route('home'));
});

test('unknown pages return 404', function () {
    $this->get('/this-page-does-not-exist')->assertNotFound();
});
