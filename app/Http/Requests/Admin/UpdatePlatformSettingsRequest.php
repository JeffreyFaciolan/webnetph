<?php

namespace App\Http\Requests\Admin;

use App\Models\CmsRole;
use App\Support\PlatformSettings;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlatformSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasCmsRole(CmsRole::SLUG_ADMIN) === true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'currency' => ['required', 'string', 'size:3', 'alpha'],
            'locale' => ['required', 'string', 'max:20', 'regex:/^[A-Za-z]{2}(-[A-Za-z0-9]{2,8})*$/'],
            'timezone' => ['required', 'string', Rule::in(timezone_identifiers_list())],
            'date_format' => ['required', Rule::in(PlatformSettings::DATE_FORMATS)],
            'booking_min_notice_hours' => ['required', 'integer', 'min:0', 'max:720'],
            'booking_max_advance_days' => ['required', 'integer', 'min:1', 'max:730'],
            'booking_cancel_cutoff_hours' => ['required', 'integer', 'min:0', 'max:720'],
            'coach_trial_days' => ['required', 'integer', 'min:0', 'max:365'],
            'coach_grace_days' => ['required', 'integer', 'min:0', 'max:90'],
            'review_auto_approve' => ['boolean'],
            'review_flag_rating' => ['required', 'integer', 'min:0', 'max:5'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'currency' => strtoupper((string) $this->input('currency')),
        ]);
    }
}
