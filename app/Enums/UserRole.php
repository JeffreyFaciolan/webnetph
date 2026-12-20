<?php

namespace App\Enums;

enum UserRole: string
{
    /** Full access: content, users, site settings, deletions. */
    case Admin = 'admin';

    /** Content management: create, edit, preview, publish and reorder content. */
    case Editor = 'editor';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Editor => 'Editor',
        };
    }
}
