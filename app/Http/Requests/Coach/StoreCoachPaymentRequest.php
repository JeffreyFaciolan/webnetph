<?php

namespace App\Http\Requests\Coach;

use App\Models\SubscriptionPlan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreCoachPaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isCoach() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'subscription_plan_id' => ['required', Rule::exists('subscription_plans', 'id')->where('is_active', true)],
            'platform_payment_method_id' => ['required', Rule::exists('platform_payment_methods', 'id')->where('is_active', true)],
            'amount' => ['required', 'numeric', 'min:1'],
            'reference_number' => ['nullable', 'string', 'max:120'],
            'payer_name' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'proof' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $plan = SubscriptionPlan::query()
                    ->active()
                    ->find($this->integer('subscription_plan_id'));

                if ($plan && (float) $this->input('amount') < (float) $plan->price) {
                    $validator->errors()->add('amount', 'The payment amount must cover the selected plan price.');
                }
            },
        ];
    }
}
