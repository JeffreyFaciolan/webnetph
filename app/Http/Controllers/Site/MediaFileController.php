<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * Serves media-library files from storage/app/public/media without needing a
 * storage symlink. File names are random UUIDs that never change, so responses
 * are cached for a year.
 */
class MediaFileController extends Controller
{
    public function __invoke(Request $request, string $path): Response
    {
        $segments = explode('/', str_replace('\\', '/', $path));

        abort_if(collect($segments)->contains(fn (string $segment) => $segment === '' || $segment === '.' || $segment === '..'), 404);

        $disk = Storage::disk('public');
        $relative = 'media/'.implode('/', $segments);

        abort_unless($disk->exists($relative), 404);

        $root = realpath($disk->path('media'));
        $file = realpath($disk->path($relative));

        abort_unless($root !== false && $file !== false && str_starts_with($file, $root.DIRECTORY_SEPARATOR), 404);

        $response = new BinaryFileResponse($file, 200, [
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
        ], true, null, true, true);

        $response->isNotModified($request);

        return $response;
    }
}
