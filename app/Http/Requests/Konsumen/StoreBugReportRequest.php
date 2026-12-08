<?php

namespace App\Http\Requests\Konsumen;

use App\Enums\BugSeverity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBugReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:5', 'max:150'],
            'description' => ['required', 'string', 'min:15', 'max:2000'],
            'severity' => ['required', Rule::enum(BugSeverity::class)],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul kendala wajib diisi.',
            'title.min' => 'Judul kendala minimal 5 karakter.',
            'description.required' => 'Detail kronologi kendala wajib dijelaskan.',
            'description.min' => 'Jelaskan kronologi kendala minimal 15 karakter agar mudah ditindaklanjuti.',
            'severity.required' => 'Pilih tingkat urgensi kendala.',
        ];
    }
}