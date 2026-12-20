<?php

namespace App\Policies;

use App\Models\Page;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Editors edit and publish existing pages. Only admins add new (legal or
 * custom) pages, and system pages (home, about, contact, privacy, terms)
 * can never be deleted because routes depend on them.
 */
class PagePolicy extends ContentPolicy
{
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Model $model): bool
    {
        return $user->isAdmin() && $model instanceof Page && ! $model->isSystem();
    }
}
