<?php

namespace App\Http\Requests;

use App\Enums\PaymentMethod;
use App\Enums\TransactionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'transaction_type' => [
                'required',
                Rule::in([TransactionType::SERVICE->value, TransactionType::PART_ONLY->value]),
            ],
            'mechanic_id' => [
                'nullable',
                'integer',
                Rule::exists('mechanics', 'id')->where('is_active', true),
            ],
            'customer_name' => ['nullable', 'string', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'vehicle_plate' => ['nullable', 'string', 'max:20'],
            'vehicle_model' => ['nullable', 'string', 'max:100'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'payment_method' => [
                'required',
                Rule::in([
                    PaymentMethod::CASH->value,
                    PaymentMethod::QRIS->value,
                    PaymentMethod::TRANSFER->value,
                ]),
            ],
            'cash_received' => ['required_if:payment_method,cash', 'nullable', 'numeric', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.item_type' => ['required', Rule::in(['product', 'service'])],
            'items.*.item_id' => ['required', 'integer'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
            'items.*.custom_price' => ['nullable', 'numeric', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
            'payment_method.in' => 'Metode pembayaran tidak valid (hanya Tunai, QRIS, atau Transfer).',
            'cash_received.required_if' => 'Nominal uang diterima wajib diisi untuk pembayaran tunai.',
            'items.required' => 'Keranjang transaksi tidak boleh kosong.',
            'items.min' => 'Minimal harus ada 1 item pada transaksi.',
            'items.*.qty.min' => 'Jumlah item minimal 1.',
        ];
    }
}
