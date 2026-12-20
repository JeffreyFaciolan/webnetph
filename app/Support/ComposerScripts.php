<?php

namespace App\Support;

use Composer\Script\Event;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\PackageManifest;

/**
 * Composer hooks that run inside the Composer process.
 *
 * The stock `@php artisan package:discover` script starts a new PHP process,
 * which needs proc_open(). Some hosts (e.g. Hostinger build servers) disable
 * proc_open(), so the manifest is built in-process instead.
 */
final class ComposerScripts
{
    public static function discoverPackages(Event $event): void
    {
        $basePath = dirname($event->getComposer()->getConfig()->get('vendor-dir'));

        (new PackageManifest(new Filesystem, $basePath, $basePath.'/bootstrap/cache/packages.php'))->build();

        $event->getIO()->write('<info>Discovered packages written to bootstrap/cache/packages.php.</info>');
    }
}
