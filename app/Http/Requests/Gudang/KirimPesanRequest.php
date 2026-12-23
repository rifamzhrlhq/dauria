<?php

namespace App\Http\Requests\Gudang;

use Illuminate\Foundation\Http\FormRequest;

class KirimPesanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'receiver_id' => 'required|exists:managed_accounts,id',
            'permintaan_id' => 'nullable|exists:formulir_permintaan_tekstil,id',
            'pesan' => 'required|string|max:1000',
        ];
    }
}
