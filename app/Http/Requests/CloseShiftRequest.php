<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CloseShiftRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'actual_cash' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'actual_cash.required' => 'Jumlah uang tunai fisik di laci wajib diisi.',
            'actual_cash.numeric' => 'Jumlah uang tunai fisik harus berupa angka.',
            'actual_cash.min' => 'Jumlah uang tunai fisik tidak boleh negatif.',
        ];
    }
}
