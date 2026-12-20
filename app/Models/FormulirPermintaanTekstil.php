<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FormulirPermintaanTekstil extends Model
{
    protected $table = 'formulir_permintaan_tekstil';

    protected $fillable = [
        'mitra_id',
        'kode_permintaan',
        'kategori_material',
        'peruntukan',
        'jumlah_kebutuhan_kg',
        'status_permintaan',
        'catatan_mitra',
    ];

    public function mitra(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mitra_id');
    }

    public function pengiriman(): HasMany
    {
        return $this->hasMany(PengirimanTekstil::class, 'permintaan_id');
    }
}
