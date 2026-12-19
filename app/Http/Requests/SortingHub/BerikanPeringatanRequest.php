<?php

namespace App\Http\Requests\SortingHub;

use Illuminate\Foundation\Http\FormRequest;

class BerikanPeringatanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'alasan_peringatan' => 'required|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'alasan_peringatan.required' => 'Alasan penerbitan peringatan wajib diisi.',
            'alasan_peringatan.max' => 'Alasan peringatan maksimal 255 karakter.',
        ];
    }
}
