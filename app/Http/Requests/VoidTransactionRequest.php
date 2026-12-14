<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VoidTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isOwner = $this->user()?->isOwner() ?? false;

        return [
            'void_reason' => ['required', 'string', 'min:5', 'max:500'],
            'owner_pin' => $isOwner
                ? ['nullable', 'digits:6']
                : ['required', 'digits:6'],
        ];
    }

    public function messages(): array
    {
        return [
            'void_reason.required' => 'Alasan pembatalan (void) wajib diisi.',
            'void_reason.min' => 'Alasan pembatalan minimal 5 karakter.',
            'owner_pin.required' => 'PIN otorisasi Owner (6 digit) wajib diisi oleh kasir.',
            'owner_pin.digits' => 'PIN Owner harus terdiri dari 6 digit angka.',
        ];
    }
}
