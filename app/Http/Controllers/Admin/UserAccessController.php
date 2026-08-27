<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateUserModuleAccessRequest;
use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UserAccessController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/access', [
            'roles' => CmsRole::query()->orderBy('name')->get(['id', 'name', 'slug', 'description']),
            'modules' => CmsModule::query()->active()->ordered()->get(['id', 'name', 'slug', 'description']),
            'users' => User::query()
                ->with(['cmsRole:id,name,slug', 'cmsModules:id,name,slug'])
                ->orderBy('name')
                ->get(['id', 'cms_role_id', 'name', 'email']),
        ]);
    }

    public function update(UpdateUserModuleAccessRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();

        $user->forceFill([
            'cms_role_id' => $validated['cms_role_id'],
        ])->save();

        $syncPayload = collect($validated['module_ids'] ?? [])
            ->mapWithKeys(fn (int|string $moduleId): array => [
                (int) $moduleId => ['granted_by' => $request->user()->id],
            ])
            ->all();

        $user->cmsModules()->sync($syncPayload);

        return back()->with('success', 'User access has been updated.');
    }
}