<?php

namespace App\Http\Requests\Admin;

use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateManagedUserRequest extends FormRequest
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
        $managedUser = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($managedUser)],
            'password' => ['nullable', 'string', 'min:8'],
            'cms_role_id' => ['required', Rule::exists('cms_roles', 'id')],
            'module_ids' => ['array'],
            'module_ids.*' => [Rule::exists('cms_modules', 'id')->where('is_active', true)],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $managedUser = $this->route('user');

                if (! $managedUser instanceof User || ! $this->user()?->is($managedUser)) {
                    return;
                }

                $adminRoleId = CmsRole::query()
                    ->where('slug', CmsRole::SLUG_ADMIN)
                    ->value('id');

                if ((int) $this->input('cms_role_id') !== (int) $adminRoleId) {
                    $validator->errors()->add('cms_role_id', 'You cannot remove admin access from your own account.');
                }
            },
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
