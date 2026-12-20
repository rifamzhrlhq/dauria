<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FormulirPengaduan extends Model
{
    protected $table = 'formulir_pengaduan';

    protected $fillable = [
        'mitra_id',
        'pengiriman_id',
        'kategori_masalah',
        'deskripsi_masalah',
        'bukti_foto',
        'hasil_verifikasi',
        'alasan_penolakan',
    ];

    public function mitra(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mitra_id');
    }

    public function pengiriman(): BelongsTo
    {
        return $this->belongsTo(PengirimanTekstil::class, 'pengiriman_id');
    }
}
