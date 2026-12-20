<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Shared policy for structured content (products, categories, projects,
 * partners, team members).
 *
 * Editors and admins can create, edit, preview, publish, unpublish and
 * reorder. Only admins can delete. Suspended accounts can do nothing.
 */
class ContentPolicy
{
    public function before(User $user): ?bool
    {
        return $user->isStaff() ? null : false;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Model $model): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Model $model): bool
    {
        return true;
    }

    public function publish(User $user, Model $model): bool
    {
        return true;
    }

    public function reorder(User $user): bool
    {
        return true;
    }

    public function delete(User $user, Model $model): bool
    {
        return $user->isAdmin();
    }
}
