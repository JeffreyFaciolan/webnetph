<?php

namespace App\Http\Requests\Site;

use App\Models\Product;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\Rule;

class StoreInquiryRequest extends FormRequest
{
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
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:40', 'regex:/^[0-9+()\-.\s]*$/'],
            'company' => ['nullable', 'string', 'max:160'],
            'subject' => ['nullable', 'string', 'max:160'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            'product_id' => ['nullable', 'integer', Rule::exists(Product::class, 'id')],
            'consent' => ['accepted'],
            // Spam protection fields; never shown to people.
            'website' => ['nullable', 'string', 'max:255'],
            'form_token' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'consent.accepted' => 'Please agree to the privacy policy so we can reply to you.',
            'phone.regex' => 'Use digits, spaces and + ( ) - only.',
        ];
    }

    /**
     * True when the hidden honeypot was filled or the form was submitted
     * implausibly fast (or without the token the page provides).
     */
    public function isLikelySpam(): bool
    {
        if (filled($this->input('website'))) {
            return true;
        }

        try {
            $loadedAt = (int) Crypt::decryptString((string) $this->input('form_token'));
        } catch (DecryptException) {
            return true;
        }

        return now()->timestamp - $loadedAt < (int) config('cms.inquiries.min_seconds_to_submit', 3);
    }
}
