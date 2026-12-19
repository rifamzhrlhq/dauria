<?php

namespace App\Http\Requests\Gudang;

use Illuminate\Foundation\Http\FormRequest;

class VerifikasiPengaduanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'hasil_verifikasi' => 'required|in:diterima,ditolak',
            'alasan_penolakan' => 'nullable|required_if:hasil_verifikasi,ditolak|string|max:500',
        ];
    }
}
