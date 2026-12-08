<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSystemParametersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'parameters' => ['required', 'array', 'min:1'],
            'parameters.*.key' => ['required', 'string', 'exists:system_parameters,key'],
            'parameters.*.value' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'parameters.*.key.exists' => 'Kunci parameter sistem tidak ditemukan di database.',
            'parameters.*.value.required' => 'Nilai parameter tidak boleh kosong.',
        ];
    }
}