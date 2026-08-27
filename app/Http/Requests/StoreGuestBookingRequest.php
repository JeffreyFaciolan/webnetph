<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreGuestBookingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'coach_service_id' => ['required', 'integer', 'exists:coach_services,id'],
            'starts_at' => ['required', 'date', 'after:now'],
            'guest_name' => ['required', 'string', 'max:255'],
            'guest_email' => ['required', 'email:rfc', 'max:255'],
            'guest_phone' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}