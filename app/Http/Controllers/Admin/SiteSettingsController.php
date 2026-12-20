<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Company details, contact information, social links, branding, navigation
 * and footer. Admin only.
 */
class SiteSettingsController extends Controller
{
    private const MEDIA_KEYS = ['logo_id', 'logo_dark_id', 'favicon_id', 'default_og_image_id'];

    public function __construct(private readonly SiteSettings $settings) {}

    public function edit(): Response
    {
        Gate::authorize('manage-settings');

        $values = $this->settings->all();
        $media = Media::query()->whereKey(array_filter(array_map(fn ($key) => $values[$key], self::MEDIA_KEYS)))->get()->keyBy('id');

        foreach (self::MEDIA_KEYS as $key) {
            $item = $media->get($values[$key]);
            $values[str_replace('_id', '', $key)] = $item ? ['id' => $item->id, 'url' => $item->url, 'alt' => $item->alt_text, 'name' => $item->original_name] : null;
        }

        return Inertia::render('admin/settings', [
            'settings' => $values,
            'socialPlatforms' => SiteSettings::SOCIAL_PLATFORMS,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        Gate::authorize('manage-settings');

        $link = ['nullable', 'string', 'max:500', 'regex:/^(\/|https?:\/\/|mailto:|tel:|#)/i'];
        $mediaRule = ['nullable', 'integer', Rule::exists(Media::class, 'id')];

        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:160'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'primary_color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'logo_id' => $mediaRule,
            'logo_dark_id' => $mediaRule,
            'favicon_id' => $mediaRule,
            'default_og_image_id' => $mediaRule,
            'default_meta_description' => ['nullable', 'string', 'max:320'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string', 'max:500'],
            'map_url' => ['nullable', 'url:http,https', 'max:1000'],
            'business_hours' => ['nullable', 'string', 'max:255'],
            'social_links' => ['nullable', 'array', 'max:12'],
            'social_links.*.platform' => ['required', Rule::in(SiteSettings::SOCIAL_PLATFORMS)],
            'social_links.*.url' => ['required', 'url:http,https', 'max:500'],
            'navigation' => ['nullable', 'array', 'max:12'],
            'navigation.*.label' => ['required', 'string', 'max:60'],
            'navigation.*.url' => ['required', ...array_slice($link, 1)],
            'footer_text' => ['nullable', 'string', 'max:1000'],
            'footer_links' => ['nullable', 'array', 'max:20'],
            'footer_links.*.label' => ['required', 'string', 'max:60'],
            'footer_links.*.url' => ['required', ...array_slice($link, 1)],
            'inquiry_recipient_email' => ['nullable', 'email', 'max:255'],
        ], [
            'navigation.*.url.regex' => 'Links must start with /, https://, mailto: or tel:.',
            'footer_links.*.url.regex' => 'Links must start with /, https://, mailto: or tel:.',
        ]);

        $validated['social_links'] = array_values($validated['social_links'] ?? []);
        $validated['navigation'] = array_values($validated['navigation'] ?? []);
        $validated['footer_links'] = array_values($validated['footer_links'] ?? []);

        $this->settings->put($validated, $request->user()->id);

        return back()->with('success', 'Site settings saved.');
    }
}
