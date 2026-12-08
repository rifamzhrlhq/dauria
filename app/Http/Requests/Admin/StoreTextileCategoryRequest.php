<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreTextileCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', 'unique:textile_categories,name'],
            'description' => ['nullable', 'string', 'max:500'],
            'point_multiplier' => ['required', 'numeric', 'min:0.1', 'max:10.0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'Nama kategori tekstil sudah ada di Master Data.',
            'point_multiplier.min' => 'Multiplier poin minimal bernilai 0.1.',
        ];
    }
}