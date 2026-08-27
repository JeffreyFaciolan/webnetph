<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePlatformPaymentMethodRequest;
use App\Models\PlatformPaymentMethod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PlatformPaymentMethodController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/payment-methods', [
            'paymentMethods' => PlatformPaymentMethod::query()
                ->ordered()
                ->withCount('payments')
                ->get(),
        ]);
    }

    public function store(StorePlatformPaymentMethodRequest $request): RedirectResponse
    {
        PlatformPaymentMethod::query()->create($this->attributes($request->validated()));

        return back()->with('success', 'Payment method has been created.');
    }

    public function update(StorePlatformPaymentMethodRequest $request, PlatformPaymentMethod $platformPaymentMethod): RedirectResponse
    {
        $platformPaymentMethod->update($this->attributes($request->validated(), $platformPaymentMethod));

        return back()->with('success', 'Payment method has been updated.');
    }

    public function destroy(PlatformPaymentMethod $platformPaymentMethod): RedirectResponse
    {
        if ($platformPaymentMethod->payments()->exists()) {
            throw ValidationException::withMessages([
                'payment_method' => 'This method has payment history. Deactivate it instead of deleting.',
            ]);
        }

        $platformPaymentMethod->delete();

        return back()->with('success', 'Payment method has been deleted.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributes(array $validated, ?PlatformPaymentMethod $method = null): array
    {
        return [
            ...$validated,
            'slug' => filled($validated['slug'] ?? null)
                ? Str::slug($validated['slug'])
                : ($method?->slug ?? Str::slug($validated['name'])),
            'is_active' => (bool) ($validated['is_active'] ?? false),
            'sort_order' => $validated['sort_order'] ?? 0,
        ];
    }
}
