<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateBrandingRequest;
use App\Models\SiteBranding;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class BrandingController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/branding', [
            'branding' => SiteBranding::current(),
        ]);
    }

    public function update(UpdateBrandingRequest $request): RedirectResponse
    {
        $branding = SiteBranding::current();
        $validated = $request->validated();

        if ($request->hasFile('logo')) {
            $validated['logo_path'] = $request->file('logo')->store('branding', 'public');
        }

        if ($request->hasFile('favicon')) {
            $validated['favicon_path'] = $request->file('favicon')->store('branding', 'public');
        }

        if ($request->hasFile('hero_banner')) {
            $validated['hero_banner_path'] = $request->file('hero_banner')->store('branding', 'public');
        }

        unset($validated['logo'], $validated['favicon'], $validated['hero_banner']);

        $branding->update([
            ...$validated,
            'updated_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Branding has been updated.');
    }
}
