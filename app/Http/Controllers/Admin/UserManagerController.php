<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateManagedUserRequest;
use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserManagerController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/users', [
            'roles' => CmsRole::query()->orderBy('name')->get(['id', 'name', 'slug', 'description']),
            'modules' => CmsModule::query()->active()->ordered()->get(['id', 'name', 'slug', 'description']),
            'users' => User::query()
                ->with(['cmsRole:id,name,slug', 'cmsModules:id,name,slug'])
                ->latest()
                ->get(['id', 'cms_role_id', 'name', 'email', 'created_at', 'updated_at']),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'cms_role_id' => $validated['cms_role_id'],
        ]);

        $this->syncModules($user, $validated['module_ids'] ?? [], $request->user());

        return back()->with('success', 'User has been created.');
    }

    public function update(UpdateManagedUserRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();
        $attributes = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'cms_role_id' => $validated['cms_role_id'],
        ];

        if (filled($validated['password'] ?? null)) {
            $attributes['password'] = $validated['password'];
        }

        $user->update($attributes);
        $this->syncModules($user, $validated['module_ids'] ?? [], $request->user());

        return back()->with('success', 'User has been updated.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()?->hasCmsRole(CmsRole::SLUG_ADMIN), 403);

        if ($request->user()->is($user)) {
            throw ValidationException::withMessages([
                'user' => 'You cannot delete your own account.',
            ]);
        }

        $user->cmsModules()->detach();
        $user->delete();

        return back()->with('success', 'User has been deleted.');
    }

    /**
     * @param  array<int, int|string>  $moduleIds
     */
    private function syncModules(User $user, array $moduleIds, User $grantor): void
    {
        $syncPayload = collect($moduleIds)
            ->mapWithKeys(fn (int|string $moduleId): array => [
                (int) $moduleId => ['granted_by' => $grantor->id],
            ])
            ->all();

        $user->cmsModules()->sync($syncPayload);
    }
}
