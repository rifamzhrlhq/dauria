<?php

namespace App\Http\Requests\SortingHub;

use Illuminate\Foundation\Http\FormRequest;

class PerbaruiStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status_verifikasi' => 'required|in:pending,diverifikasi,peringatan,ditolak',
            'status_transaksi' => 'required|in:menunggu_kedatangan,dalam_proses,selesai,dibatalkan',
        ];
    }
}
