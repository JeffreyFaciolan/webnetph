<?php

namespace App\Http\Requests\Coach;

use App\Enums\BookingMode;
use App\Models\CoachContact;
use App\Models\CoachProfile;
use App\Models\Sport;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateCoachProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isCoach() === true;
    }

    /**
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        $profileId = $this->user()?->coachProfile?->id;

        return [
            'display_name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'alpha_dash:ascii',
                'max:80',
                Rule::unique((new CoachProfile)->getTable(), 'slug')->ignore($profileId),
            ],
            'headline' => ['nullable', 'string', 'max:140'],
            'bio' => ['nullable', 'string', 'max:5000'],
            'location' => ['nullable', 'string', 'max:255'],
            'location_province_code' => ['nullable', 'string', 'max:20'],
            'location_province' => ['nullable', 'string', 'max:255', 'required_with:location_province_code'],
            'location_city_code' => ['nullable', 'string', 'max:20', 'required_with:location_city'],
            'location_city' => ['nullable', 'string', 'max:255', 'required_with:location_city_code'],
            'contacts' => ['array'],
            'contacts.*.type' => ['required', Rule::in(CoachContact::types())],
            'contacts.*.label' => ['nullable', 'string', 'max:255'],
            // Blank rows (a type picked but nothing typed yet) are dropped
            // on save rather than rejected — see ProfileController::update().
            'contacts.*.value' => ['nullable', 'string', 'max:255'],
            'contacts.*.is_visible' => ['boolean'],
            'booking_mode' => ['required', Rule::enum(BookingMode::class)],
            'years_experience' => ['nullable', 'integer', 'min:0', 'max:80'],
            'accepts_online_sessions' => ['boolean'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'sport_ids' => ['array'],
            'sport_ids.*' => ['integer', Rule::exists((new Sport)->getTable(), 'id')->where('is_active', true)],
            'services' => ['array'],
            'services.*.name' => ['nullable', 'string', 'max:255'],
            'services.*.description' => ['nullable', 'string', 'max:1000'],
            'services.*.duration_minutes' => ['nullable', 'integer', 'min:15', 'max:480'],
            'services.*.price' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'services.*.is_active' => ['boolean'],
            'publish' => ['boolean'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                collect($this->input('services', []))->each(function (array $service, int $index) use ($validator): void {
                    $hasAnyValue = filled($service['name'] ?? null)
                        || filled($service['description'] ?? null)
                        || filled($service['duration_minutes'] ?? null)
                        || filled($service['price'] ?? null);

                    if (! $hasAnyValue) {
                        return;
                    }

                    foreach (['name', 'duration_minutes', 'price'] as $field) {
                        if (! filled($service[$field] ?? null)) {
                            $validator->errors()->add("services.{$index}.{$field}", 'Complete the service name, duration, and price.');
                        }
                    }
                });

                if (! $this->boolean('publish')) {
                    return;
                }

                // slug and headline are intentionally not required: a blank
                // slug is auto-generated from the display name on save (see
                // ProfileController::uniqueSlug()), and a headline is nice
                // to have but not essential to a public profile.
                foreach (['bio', 'location'] as $field) {
                    if (! filled($this->input($field))) {
                        $validator->errors()->add($field, 'This field is required before publishing.');
                    }
                }

                if (count($this->input('sport_ids', [])) === 0) {
                    $validator->errors()->add('sport_ids', 'Select at least one sport before publishing.');
                }

                $hasCompleteService = collect($this->input('services', []))->contains(function (array $service): bool {
                    return filled($service['name'] ?? null)
                        && filled($service['duration_minutes'] ?? null)
                        && filled($service['price'] ?? null)
                        && filter_var($service['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
                });

                if (! $hasCompleteService) {
                    $validator->errors()->add('services', 'Add at least one active service before publishing.');
                }

                // A hidden contact is saved but not shown to visitors, so it
                // doesn't count toward "visitors can actually reach you".
                $hasContactChannel = collect($this->input('contacts', []))->contains(fn (array $contact): bool => filled($contact['value'] ?? null)
                    && filter_var($contact['is_visible'] ?? true, FILTER_VALIDATE_BOOLEAN));

                if ($this->input('booking_mode') === BookingMode::Contact->value && ! $hasContactChannel) {
                    $validator->errors()->add('contacts', 'Add at least one visible contact method before publishing a contact-only profile.');
                }

                if (! $this->user()?->coachProfile?->hasActiveAccess()) {
                    $validator->errors()->add('subscription', 'An active trial or approved subscription is required before publishing.');
                }
            },
        ];
    }
}
