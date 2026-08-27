<?php

namespace App\Http\Requests\Admin;

use App\Enums\CoachProfileStatus;
use App\Enums\UserStatus;
use App\Models\CmsRole;
use App\Models\CoachProfile;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateManagedCoachRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->hasCmsRole(CmsRole::SLUG_ADMIN) === true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'user_status' => ['required', Rule::enum(UserStatus::class)],
            'profile_status' => ['required', Rule::enum(CoachProfileStatus::class)],
            'trial_ends_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $profile = $this->route('coachProfile');

                if (! $profile instanceof CoachProfile) {
                    return;
                }

                if ($this->input('profile_status') !== CoachProfileStatus::Published->value) {
                    return;
                }

                if ($profile->isPublishable()) {
                    return;
                }

                $validator->errors()->add('profile_status', 'This profile cannot be published until its required details are complete.');
            },
        ];
    }
}