<?php

namespace App\Http\Requests\Admin;

use App\Models\CmsModule;
use App\Models\OjtProgram;
use App\Models\OjtProgramImage;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOjtProgramRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->hasModuleAccess(CmsModule::SLUG_OJT_PROGRAMS) === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $program = $this->route('ojtProgram');

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash:ascii', Rule::unique('ojt_programs', 'slug')->ignore($program)],
            'summary' => ['nullable', 'string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'duration' => ['nullable', 'string', 'max:255'],
            'delivery_mode' => ['required', Rule::in([
                OjtProgram::DELIVERY_ONSITE,
                OjtProgram::DELIVERY_REMOTE,
                OjtProgram::DELIVERY_HYBRID,
            ])],
            'requirements' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'images' => ['nullable', 'array', 'max:8'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'primary_image_id' => [
                'nullable',
                Rule::exists((new OjtProgramImage)->getTable(), 'id')->where('ojt_program_id', $program?->id),
            ],
            'is_published' => ['boolean'],
        ];
    }
}
