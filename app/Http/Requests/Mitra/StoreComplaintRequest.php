<?php

namespace App\Http\Requests\Mitra;

use App\Enums\ComplaintCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreComplaintRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'material_request_id' => ['nullable', 'exists:material_requests,id'],
            'textile_delivery_id' => ['nullable', 'exists:textile_deliveries,id'],
            'category' => ['required', Rule::enum(ComplaintCategory::class)],
            'description' => ['required', 'string', 'min:10', 'max:2000'],
            'evidence' => ['nullable', 'image', 'max:4096'],
        ];
    }
}
