<?php

namespace App\Http\Requests\SortingHub;

use Illuminate\Foundation\Http\FormRequest;

class SimpanDataTekstilRequest extends FormRequest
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
            'peruntukan' => 'required|in:reuse,recycle',
            'grade_kualitas' => 'required|string|max:50',
            'berat_bersih' => 'required|numeric|min:0.1',
            'jumlah_item' => 'required|integer|min:1',
            'lokasi_rak_gudang' => 'nullable|string|max:100',
            'keterangan' => 'nullable|string',
        ];
    }
}
