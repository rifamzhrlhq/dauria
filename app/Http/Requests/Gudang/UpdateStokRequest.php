<?php

namespace App\Http\Requests\Gudang;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStokRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'kategori_material' => 'required|string|max:100',
            'tipe_tekstil' => 'required|string|max:100',
            'grade_kualitas' => 'required|string|max:50',
            'berat_bersih' => 'required|numeric|min:0',
            'lokasi_rak_gudang' => 'required|string|max:100',
            'status_stok' => 'required|in:tersedia,dialokasikan,terdistribusi',
        ];
    }
}
