<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePurchaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'supplier_id' => [
                'required',
                'integer',
                Rule::exists('suppliers', 'id')->whereNull('deleted_at'),
            ],
            'reference_no' => ['nullable', 'string', 'max:100'],
            'purchase_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('products', 'id')->whereNull('deleted_at'),
            ],
            'items.*.qty' => ['required', 'integer', 'min:1'],
            'items.*.unit_cost' => ['required', 'numeric', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'supplier_id.required' => 'Supplier wajib dipilih.',
            'purchase_date.required' => 'Tanggal pembelian wajib diisi.',
            'items.required' => 'Minimal harus ada 1 sparepart dalam faktur pembelian.',
            'items.min' => 'Minimal harus ada 1 sparepart dalam faktur pembelian.',
            'items.*.product_id.required' => 'Sparepart pada setiap baris wajib dipilih.',
            'items.*.product_id.distinct' => 'Sparepart yang sama tidak boleh dipilih lebih dari satu kali dalam satu faktur.',
            'items.*.qty.min' => 'Jumlah beli (qty) minimal 1.',
            'items.*.unit_cost.min' => 'Harga beli satuan tidak boleh negatif.',
        ];
    }
}
