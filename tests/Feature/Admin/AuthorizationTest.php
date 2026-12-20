<?php

use App\Models\Inquiry;
use App\Models\Media;
use App\Models\Page;
use App\Models\Product;
use App\Models\User;

test('guests are sent to the login page', function (string $uri) {
    $this->get($uri)->assertRedirect('/login');
})->with(['/admin', '/admin/products', '/admin/media', '/admin/inquiries', '/admin/users', '/admin/settings']);

test('suspended staff are signed out', function () {
    $user = User::factory()->suspended()->create();

    $this->actingAs($user)->get('/admin')->assertRedirect('/login');
    $this->assertGuest();
});

test('editors can reach content screens', function (string $uri) {
    $this->actingAs(User::factory()->editor()->create())->get($uri)->assertOk();
})->with([
    '/admin',
    '/admin/pages',
    '/admin/categories',
    '/admin/products',
    '/admin/products/create',
    '/admin/projects',
    '/admin/partners',
    '/admin/team',
    '/admin/media',
    '/admin/inquiries',
]);

test('editors cannot manage users or site settings', function () {
    $editor = User::factory()->editor()->create();

    $this->actingAs($editor)->get('/admin/users')->assertForbidden();
    $this->actingAs($editor)->post('/admin/users', ['name' => 'X', 'email' => 'x@example.test', 'role' => 'admin', 'password' => 'Password123!'])->assertForbidden();
    $this->actingAs($editor)->get('/admin/settings')->assertForbidden();
    $this->actingAs($editor)->put('/admin/settings', ['company_name' => 'Hijacked', 'primary_color' => '#000000'])->assertForbidden();
});

test('editors cannot delete content, media or inquiries', function () {
    $editor = User::factory()->editor()->create();
    $product = Product::factory()->create();
    $inquiry = Inquiry::factory()->create();
    $media = Media::factory()->create();

    $this->actingAs($editor)->delete(route('admin.products.destroy', $product))->assertForbidden();
    $this->actingAs($editor)->delete(route('admin.inquiries.destroy', $inquiry))->assertForbidden();
    $this->actingAs($editor)->delete(route('admin.media.destroy', $media))->assertForbidden();

    expect($product->fresh())->not->toBeNull()
        ->and($inquiry->fresh())->not->toBeNull()
        ->and($media->fresh())->not->toBeNull();
});

test('admins can reach every admin screen', function (string $uri) {
    $this->actingAs(User::factory()->admin()->create())->get($uri)->assertOk();
})->with(['/admin', '/admin/users', '/admin/settings', '/admin/pages/create']);

test('admins can delete content', function () {
    $product = Product::factory()->create();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('admin.products.destroy', $product))
        ->assertRedirect();

    expect($product->fresh())->toBeNull();
});

test('system pages cannot be deleted, even by admins', function () {
    $page = Page::factory()->system(Page::KEY_HOME, Page::TEMPLATE_HOME)->create();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('admin.pages.destroy', $page))
        ->assertForbidden();
});

test('previews require a staff login', function () {
    $product = Product::factory()->draft()->create();

    $this->get(route('admin.preview', ['type' => 'products', 'id' => $product->id]))->assertRedirect('/login');

    $this->actingAs(User::factory()->editor()->create())
        ->get(route('admin.preview', ['type' => 'products', 'id' => $product->id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('site/offerings/show')->where('preview', true)->where('seo.noindex', true));
});

test('the last active admin cannot be demoted or removed', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.users.update', $admin), ['name' => $admin->name, 'email' => $admin->email, 'role' => 'editor', 'status' => 'active'])
        ->assertSessionHasErrors('role');

    expect($admin->fresh()->isAdmin())->toBeTrue();
    $this->actingAs($admin)->delete(route('admin.users.destroy', $admin))->assertForbidden();
});

test('admins can create editor accounts', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.users.store'), ['name' => 'New Editor', 'email' => 'editor@example.test', 'role' => 'editor', 'password' => 'a-long-Passw0rd!'])
        ->assertSessionHasNoErrors();

    expect(User::query()->where('email', 'editor@example.test')->sole()->isEditor())->toBeTrue();
});

test('admin pages are marked noindex', function () {
    $this->actingAs(User::factory()->editor()->create())
        ->get('/admin')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
});
