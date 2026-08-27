<?php

namespace App\Http\Requests\Admin;

use App\Models\CmsModule;
use App\Models\CmsRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->hasCmsRole(CmsRole::SLUG_ADMIN) === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8'],
            'cms_role_id' => ['required', Rule::exists('cms_roles', 'id')],
            'module_ids' => ['array'],
            'module_ids.*' => [Rule::exists('cms_modules', 'id')->where('is_active', true)],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function validated($key = null, $default = null): array
    {
        $validated = parent::validated($key, $default);

        $adminRoleId = CmsRole::query()
            ->where('slug', CmsRole::SLUG_ADMIN)
            ->value('id');

        if ((int) $validated['cms_role_id'] === (int) $adminRoleId) {
            $validated['module_ids'] = CmsModule::query()->active()->pluck('id')->all();
        }

        return $validated;
    }
}
