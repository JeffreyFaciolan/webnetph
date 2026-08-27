<?php

namespace App\Http\Requests;

use App\Models\Sport;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PublicCoachDirectoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'sport' => ['nullable', 'string', Rule::exists((new Sport)->getTable(), 'slug')->where('is_active', true)],
            'province' => ['nullable', 'string', 'max:20'],
            'city' => ['nullable', 'string', 'max:20'],
            'online' => ['nullable', 'boolean'],
            'sort' => ['nullable', Rule::in(['latest', 'name'])],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }
}