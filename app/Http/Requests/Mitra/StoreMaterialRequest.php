<?php

namespace App\Http\Requests\Mitra;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMaterialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'staf_gudang_textile_id' => ['nullable', 'exists:staf_gudang_textiles,id'],
            'textile_category_id' => ['nullable', 'exists:textile_categories,id'],
            'request_type' => ['required', Rule::in(['reuse', 'recycle'])],
            'is_reservation' => ['boolean'],
            'material_needed' => ['required', 'string', 'max:100'],
            'requested_quantity' => [
                'nullable',
                'required_if:request_type,reuse',
                'integer',
                'min:1',
            ],
            'requested_weight_kg' => [
                'nullable',
                'required_if:request_type,recycle',
                'numeric',
                'min:0.5',
            ],
            'needed_date' => ['nullable', 'date', 'after_or_equal:today'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'material_needed.required' => 'Jenis material tekstil wajib diisi.',
            'requested_quantity.required_if' => 'Jumlah (pcs) wajib diisi untuk permintaan jenis Reuse.',
            'requested_weight_kg.required_if' => 'Kebutuhan berat (kg) wajib diisi untuk permintaan jenis Recycle.',
        ];
    }
}
