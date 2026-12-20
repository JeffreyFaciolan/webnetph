<?php

namespace App\Policies;

use App\Models\User;

/**
 * Only active admins manage staff accounts.
 */
class UserPolicy
{
    public function before(User $user): ?bool
    {
        return $user->isStaff() && $user->isAdmin() ? null : false;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, User $model): bool
    {
        return true;
    }

    public function delete(User $user, User $model): bool
    {
        return ! $user->is($model);
    }
}
