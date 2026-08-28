<?php

namespace App\Http\Controllers\Coach;

use App\Enums\CoachProfileStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Coach\UpdateCoachProfileRequest;
use App\Models\CoachContact;
use App\Models\CoachProfile;
use App\Models\Sport;
use App\Services\CoachProfilePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(private readonly CoachProfilePresenter $presenter) {}

    public function edit(Request $request): Response
    {
        $profile = $request->user()
            ->coachProfile()
            ->with([
                'sports:id,name,slug',
                'services:id,coach_profile_id,name,description,duration_minutes,price,is_active,sort_order',
                'contacts:id,coach_profile_id,type,label,value,sort_order,is_visible',
            ])
            ->firstOrFail();

        Gate::authorize('update', $profile);

        return Inertia::render('coach/profile', [
            'profile' => $profile,
            'sports' => Sport::query()->active()->ordered()->get(['id', 'name', 'slug']),
            'completionIssues' => $profile->publishBlockingIssues(),
        ]);
    }

    /**
     * Renders the same public-facing page a visitor would see, sourced from
     * the coach's own profile regardless of publish status — unlike the real
     * public route, which 404s on anything not yet published.
     */
    public function preview(Request $request): Response
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        Gate::authorize('update', $profile);

        return $this->presenter->render($profile, preview: true);
    }

    public function update(UpdateCoachProfileRequest $request): RedirectResponse
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        Gate::authorize('update', $profile);

        $validated = $request->validated();
        $oldPhotoPath = $profile->profile_photo_path;

        DB::transaction(function () use ($request, $validated, $profile): void {
            $profilePhotoPath = $profile->profile_photo_path;

            if ($request->hasFile('profile_photo')) {
                $profilePhotoPath = $request->file('profile_photo')->store('coach-profiles', 'public');
            }

            $slug = filled($validated['slug'] ?? null)
                ? Str::slug($validated['slug'])
                : $this->uniqueSlug($validated['display_name'], $profile);

            $profile->update([
                'slug' => $slug,
                'display_name' => $validated['display_name'],
                'headline' => $validated['headline'] ?? null,
                'bio' => $validated['bio'] ?? null,
                'location' => $this->resolveLocationLabel($validated),
                'location_province_code' => $validated['location_province_code'] ?? null,
                'location_province' => $validated['location_province'] ?? null,
                'location_city_code' => $validated['location_city_code'] ?? null,
                'location_city' => $validated['location_city'] ?? null,
                'booking_mode' => $validated['booking_mode'],
                'years_experience' => $validated['years_experience'] ?? null,
                'accepts_online_sessions' => (bool) ($validated['accepts_online_sessions'] ?? false),
                'profile_photo_path' => $profilePhotoPath,
            ]);

            $profile->sports()->sync($validated['sport_ids'] ?? []);

            $profile->services()->delete();

            collect($validated['services'] ?? [])
                ->filter(fn (array $service): bool => filled($service['name'] ?? null))
                ->values()
                ->each(function (array $service, int $index) use ($profile): void {
                    $profile->services()->create([
                        'name' => $service['name'],
                        'description' => $service['description'] ?? null,
                        'duration_minutes' => $service['duration_minutes'],
                        'price' => $service['price'],
                        'is_active' => (bool) ($service['is_active'] ?? true),
                        'sort_order' => $index + 1,
                    ]);
                });

            $profile->contacts()->delete();

            collect($validated['contacts'] ?? [])
                ->filter(fn (array $contact): bool => filled($contact['value'] ?? null))
                ->values()
                ->each(function (array $contact, int $index) use ($profile): void {
                    $profile->contacts()->create([
                        'type' => $contact['type'],
                        'label' => $contact['type'] === CoachContact::TYPE_OTHER ? ($contact['label'] ?? null) : null,
                        'value' => $contact['value'],
                        'sort_order' => $index,
                        'is_visible' => (bool) ($contact['is_visible'] ?? true),
                    ]);
                });

            $profile->load(['sports:id', 'services:id,coach_profile_id,is_active']);

            if ((bool) ($validated['publish'] ?? false) && $profile->isPublishable()) {
                $profile->forceFill([
                    'status' => CoachProfileStatus::Published,
                    'published_at' => $profile->published_at ?? now(),
                ])->save();

                return;
            }

            $profile->forceFill([
                'status' => CoachProfileStatus::Draft,
                'published_at' => null,
            ])->save();
        });

        if ($request->hasFile('profile_photo') && $oldPhotoPath && $oldPhotoPath !== $profile->fresh()->profile_photo_path) {
            Storage::disk('public')->delete($oldPhotoPath);
        }

        return to_route('coach.profile.edit')->with('success', 'Coach profile updated.');
    }

    /**
     * Keep the human-readable `location` column authoritative for display and
     * text search, deriving it from the picked city/province when available and
     * otherwise honouring the free-text fallback input.
     *
     * @param  array<string, mixed>  $validated
     */
    private function resolveLocationLabel(array $validated): ?string
    {
        $city = $validated['location_city'] ?? null;
        $province = $validated['location_province'] ?? null;

        if (filled($city) && filled($province)) {
            return "{$city}, {$province}";
        }

        return ($validated['location'] ?? null) ?: ($province ?: null);
    }

    private function uniqueSlug(string $displayName, CoachProfile $profile): string
    {
        $baseSlug = Str::slug($displayName) ?: 'coach';
        $slug = $baseSlug;
        $suffix = 2;

        while (CoachProfile::query()
            ->where('slug', $slug)
            ->whereKeyNot($profile->id)
            ->exists()) {
            $slug = "{$baseSlug}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}