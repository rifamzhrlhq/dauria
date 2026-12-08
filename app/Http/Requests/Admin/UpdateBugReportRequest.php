<?php

namespace App\Http\Requests\Admin;

use App\Enums\BugStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBugReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(BugStatus::class)],
            'admin_notes' => [
                Rule::requiredIf(fn () => in_array($this->input('status'), [
                    BugStatus::RESOLVED->value,
                    BugStatus::CLOSED->value,
                ], true)),
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'admin_notes.required' => 'Catatan tindak lanjut wajib diisi saat menyelesaikan atau menutup laporan kendala.',
        ];
    }
}