<?php

namespace App\Services;

use App\Models\Media;
use App\Models\User;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/**
 * Stores uploads on the public disk and generates resized WebP copies with GD
 * so public pages can serve responsive images (srcset).
 */
class MediaLibrary
{
    private const DISK = 'public';

    public function store(UploadedFile $file, User $uploader, ?string $altText = null): Media
    {
        $extension = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
        $directory = 'media/'.now()->format('Y/m');
        $basename = (string) Str::uuid();
        $path = $file->storeAs($directory, "{$basename}.{$extension}", self::DISK);

        [$width, $height] = $this->dimensions(Storage::disk(self::DISK)->path($path));

        $media = Media::query()->create([
            'disk' => self::DISK,
            'path' => $path,
            'original_name' => Str::limit($file->getClientOriginalName(), 250, ''),
            'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
            'size' => $file->getSize(),
            'width' => $width,
            'height' => $height,
            'alt_text' => $altText,
            'uploaded_by' => $uploader->id,
        ]);

        $media->forceFill(['variants' => $this->generateVariants($media, $directory, $basename)])->save();

        return $media;
    }

    public function delete(Media $media): void
    {
        $media->deleteFiles();
        $media->delete();
    }

    /**
     * @return array{0: int|null, 1: int|null}
     */
    private function dimensions(string $absolutePath): array
    {
        $size = @getimagesize($absolutePath);

        return $size ? [(int) $size[0], (int) $size[1]] : [null, null];
    }

    /**
     * @return array<int, string>|null
     */
    private function generateVariants(Media $media, string $directory, string $basename): ?array
    {
        // Animated GIFs would lose their animation; keep them as-is.
        if (! extension_loaded('gd') || ! $media->width || ! in_array($media->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return null;
        }

        $disk = Storage::disk(self::DISK);
        $variants = [];
        $source = null;

        try {
            $source = $this->load($disk->path($media->path), $media->mime_type);

            if (! $source) {
                return null;
            }

            $useWebp = function_exists('imagewebp');

            foreach (config('cms.media.variant_widths', []) as $targetWidth) {
                if ($targetWidth >= $media->width) {
                    continue;
                }

                $targetHeight = (int) round($media->height * ($targetWidth / $media->width));
                $resized = imagecreatetruecolor($targetWidth, $targetHeight);
                imagealphablending($resized, false);
                imagesavealpha($resized, true);
                imagecopyresampled($resized, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $media->width, $media->height);

                $extension = $useWebp ? 'webp' : ($media->mime_type === 'image/png' ? 'png' : 'jpg');
                $variantPath = "{$directory}/{$basename}-{$targetWidth}.{$extension}";

                ob_start();
                match ($extension) {
                    'webp' => imagewebp($resized, null, 82),
                    'png' => imagepng($resized, null, 8),
                    default => imagejpeg($resized, null, 82),
                };
                $disk->put($variantPath, (string) ob_get_clean());
                unset($resized);

                $variants[$targetWidth] = $variantPath;
            }
        } catch (Throwable $exception) {
            // Variants are an optimisation; the original is still served.
            report($exception);
        }

        return $variants ?: null;
    }

    private function load(string $path, string $mimeType): ?GdImage
    {
        $image = match ($mimeType) {
            'image/jpeg' => @imagecreatefromjpeg($path),
            'image/png' => @imagecreatefrompng($path),
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($path) : false,
            default => false,
        };

        return $image instanceof GdImage ? $image : null;
    }
}
