<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Staff accounts. Admin only (UserPolicy).
 */
class UserController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);

        return Inertia::render('admin/users/index', [
            'users' => User::query()->orderBy('name')->get()->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'status' => $user->status->value,
                'last_login_at' => $user->last_login_at?->toIso8601String(),
                'created_at' => $user->created_at?->toIso8601String(),
                'is_self' => $request->user()->is($user),
            ]),
            'roles' => collect(UserRole::cases())->map(fn (UserRole $role) => ['value' => $role->value, 'label' => $role->label()]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)],
            'role' => ['required', Rule::enum(UserRole::class)],
            'password' => ['required', 'string', Password::defaults()],
        ]);

        $user = User::query()->create([...$validated, 'status' => UserStatus::Active]);
        $user->forceFill(['email_verified_at' => now()])->save();

        return back()->with('success', "Account created for {$user->name}. Share the password securely, or ask them to use \"Forgot password\".");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)->ignore($user)],
            'role' => ['required', Rule::enum(UserRole::class)],
            'status' => ['required', Rule::enum(UserStatus::class)],
            'password' => ['nullable', 'string', Password::defaults()],
        ]);

        $losesAdmin = $user->isAdmin() && $user->isActive()
            && ($validated['role'] !== UserRole::Admin->value || $validated['status'] !== UserStatus::Active->value);

        if ($losesAdmin && $request->user()->is($user)) {
            throw ValidationException::withMessages(['role' => 'You cannot remove your own admin access or suspend yourself.']);
        }

        if ($losesAdmin && $this->activeAdminCount() <= 1) {
            throw ValidationException::withMessages(['role' => 'At least one active admin is required.']);
        }

        if (blank($validated['password'] ?? null)) {
            unset($validated['password']);
        }

        $user->update($validated);

        return back()->with('success', 'Account updated.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);

        if ($user->isAdmin() && $user->isActive() && $this->activeAdminCount() <= 1) {
            throw ValidationException::withMessages(['user' => 'At least one active admin is required.']);
        }

        $user->delete();

        return back()->with('success', 'Account deleted.');
    }

    private function activeAdminCount(): int
    {
        return User::query()->where('role', UserRole::Admin)->active()->count();
    }
}
