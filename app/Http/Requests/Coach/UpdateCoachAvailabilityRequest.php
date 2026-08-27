<?php

namespace App\Http\Requests\Coach;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateCoachAvailabilityRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isCoach() === true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'availability' => ['array', 'max:7'],
            'availability.*.weekday' => ['required', 'integer', 'between:0,6'],
            'availability.*.starts_at' => ['required', 'date_format:H:i'],
            'availability.*.ends_at' => ['required', 'date_format:H:i'],
            'availability.*.slot_interval_minutes' => ['required', 'integer', 'min:15', 'max:240'],
            'availability.*.is_active' => ['boolean'],
            'blocked_dates' => ['array', 'max:30'],
            'blocked_dates.*.blocked_date' => ['required', 'date', 'after_or_equal:today'],
            'blocked_dates.*.reason' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                foreach ($this->input('availability', []) as $index => $availability) {
                    if (($availability['starts_at'] ?? null) && ($availability['ends_at'] ?? null) && $availability['ends_at'] <= $availability['starts_at']) {
                        $validator->errors()->add("availability.{$index}.ends_at", 'The end time must be after the start time.');
                    }
                }
            },
        ];
    }
}