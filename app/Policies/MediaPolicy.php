<?php

namespace App\Policies;

use App\Models\Media;
use App\Models\User;

class MediaPolicy
{
    public function before(User $user): ?bool
    {
        return $user->isStaff() ? null : false;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Media $media): bool
    {
        return true;
    }

    /**
     * Admins can delete anything; editors only their own uploads.
     */
    public function delete(User $user, Media $media): bool
    {
        return $user->isAdmin() || $media->uploaded_by === $user->id;
    }
}
