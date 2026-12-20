<?php

use App\Models\Media;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->editor = User::factory()->editor()->create();
});

test('staff can upload an image with alt text and it is served publicly', function () {
    $this->actingAs($this->editor)
        ->post(route('admin.media.store'), ['file' => UploadedFile::fake()->image('team-photo.jpg', 1200, 800), 'alt_text' => 'Team at the office'])
        ->assertSessionHasNoErrors();

    $media = Media::query()->sole();
    expect($media->alt_text)->toBe('Team at the office')
        ->and($media->width)->toBe(1200)
        ->and($media->uploaded_by)->toBe($this->editor->id);

    Storage::disk('public')->assertExists($media->path);

    $this->get($media->url)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
});

test('uploads return json for the media picker', function () {
    $this->actingAs($this->editor)
        ->postJson(route('admin.media.store'), ['file' => UploadedFile::fake()->image('logo.png', 400, 200)])
        ->assertCreated()
        ->assertJsonStructure(['id', 'url', 'thumb_url', 'alt']);
});

test('uploads are validated', function (UploadedFile $file) {
    $this->actingAs($this->editor)
        ->post(route('admin.media.store'), ['file' => $file])
        ->assertSessionHasErrors('file');

    expect(Media::query()->count())->toBe(0);
})->with([
    'not an image' => [fn () => UploadedFile::fake()->create('script.php', 10, 'application/x-php')],
    'svg' => [fn () => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml')],
    'too large' => [fn () => UploadedFile::fake()->image('huge.jpg')->size(config('cms.media.max_upload_size') + 1)],
    'too many pixels' => [fn () => UploadedFile::fake()->image('wide.jpg', config('cms.media.max_dimension') + 1, 10)],
]);

test('alt text and caption can be edited', function () {
    $media = Media::factory()->create();

    $this->actingAs($this->editor)
        ->put(route('admin.media.update', $media), ['alt_text' => 'New alt', 'caption' => 'Caption'])
        ->assertSessionHasNoErrors();

    expect($media->fresh()->alt_text)->toBe('New alt');
});

test('uploaders and admins can delete media, and files are removed', function () {
    $this->actingAs($this->editor)->post(route('admin.media.store'), ['file' => UploadedFile::fake()->image('a.jpg', 100, 100)]);
    $media = Media::query()->sole();

    $this->actingAs($this->editor)->delete(route('admin.media.destroy', $media))->assertRedirect();

    expect($media->fresh())->toBeNull();
    Storage::disk('public')->assertMissing($media->path);
});

test('media paths cannot escape the media folder', function () {
    $this->get('/media/../../.env')->assertNotFound();
    $this->get('/media/..%2F..%2F.env')->assertNotFound();
});
