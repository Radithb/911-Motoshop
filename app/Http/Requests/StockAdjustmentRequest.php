<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StockAdjustmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'mode' => ['required', Rule::in(['set', 'delta'])],
            'actual_stock' => ['required_if:mode,set', 'nullable', 'integer', 'min:0'],
            'qty_change' => ['required_if:mode,delta', 'nullable', 'integer', 'not_in:0'],
            'notes' => ['required', 'string', 'min:3', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'actual_stock.required_if' => 'Stok fisik aktual wajib diisi.',
            'actual_stock.min' => 'Stok fisik aktual minimal 0.',
            'qty_change.required_if' => 'Selisih perubahan stok (+/-) wajib diisi.',
            'qty_change.not_in' => 'Selisih perubahan stok tidak boleh 0.',
            'notes.required' => 'Alasan stock opname wajib diisi.',
            'notes.min' => 'Alasan stock opname minimal 3 karakter.',
        ];
    }
}
