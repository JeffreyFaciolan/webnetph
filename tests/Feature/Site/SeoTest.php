<?php

use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('the sitemap lists live content only', function () {
    $live = Project::factory()->published()->create();
    $draft = Project::factory()->draft()->create();
    $scheduled = Project::factory()->scheduled()->create();
    $product = Product::factory()->published()->create();

    $this->get('/sitemap.xml')
        ->assertOk()
        ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
        ->assertSee(route('portfolio.show', $live), false)
        ->assertSee($product->publicUrl(), false)
        ->assertSee(route('pages.show', 'privacy-policy'), false)
        ->assertDontSee(route('portfolio.show', $draft), false)
        ->assertDontSee(route('portfolio.show', $scheduled), false);
});

test('robots.txt blocks crawlers outside production', function () {
    $this->get('/robots.txt')->assertOk()->assertSee('Disallow: /');
});

test('robots.txt allows crawlers in production and points to the sitemap', function () {
    app()->detectEnvironment(fn () => 'production');

    $this->get('/robots.txt')
        ->assertOk()
        ->assertSee('Disallow: /admin')
        ->assertSee('Sitemap: '.route('sitemap'));
});

test('pages expose titles, canonical urls and organization structured data', function () {
    $project = Project::factory()->published()->create(['title' => 'Example Project', 'meta_description' => 'Short description.']);

    $this->get(route('portfolio.show', $project))
        ->assertSee('<link inertia="canonical" rel="canonical" href="'.route('portfolio.show', $project).'">', false)
        ->assertSee('content="Short description."', false)
        ->assertInertia(fn ($page) => $page->where('seo.title', fn ($title) => str_starts_with($title, 'Example Project |')));

    $this->get('/')->assertSee('"@type":"Organization"', false);
});

test('seo values are escaped in the server-rendered head', function () {
    $project = Project::factory()->published()->create(['title' => '"><script>alert(1)</script>']);

    $this->get(route('portfolio.show', $project))
        ->assertDontSee('<script>alert(1)</script>', false);
});

test('legal pages render markdown without allowing raw html', function () {
    Page::query()->where('key', Page::KEY_PRIVACY)->update(['body' => "## Data we collect\n\n<script>alert(1)</script>"]);

    $this->get('/privacy-policy')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('page.body_html', fn ($html) => str_contains($html, '<h2>Data we collect</h2>') && ! str_contains($html, '<script>')));
});
