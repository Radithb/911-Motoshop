<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OpenShiftRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'opening_cash' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'opening_cash.required' => 'Modal awal kas laci wajib diisi.',
            'opening_cash.numeric' => 'Modal awal harus berupa angka.',
            'opening_cash.min' => 'Modal awal tidak boleh kurang dari 0.',
        ];
    }
}
