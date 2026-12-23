<?php

namespace App\Http\Requests\Gudang;

use Illuminate\Foundation\Http\FormRequest;

class OrganisirPengirimanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'permintaan_id' => 'required|exists:formulir_permintaan_tekstil,id',
            'jadwal_pengiriman' => 'required|date',
            'rute_tujuan' => 'required|string|max:255',
            'selected_tekstil_ids' => 'required|array|min:1',
            'selected_tekstil_ids.*' => 'exists:data_tekstil,id',
            'catatan_logistik' => 'nullable|string',
        ];
    }
}
