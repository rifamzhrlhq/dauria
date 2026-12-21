<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PengirimanTekstil extends Model
{
    protected $table = 'pengiriman_tekstil';

    protected $fillable = [
        'permintaan_id',
        'staf_gudang_id',
        'kode_pengiriman',
        'jadwal_pengiriman',
        'rute_tujuan',
        'status_pengiriman',
        'catatan_logistik',
    ];

    public function permintaan(): BelongsTo
    {
        return $this->belongsTo(FormulirPermintaanTekstil::class, 'permintaan_id');
    }

    public function stafGudang(): BelongsTo
    {
        return $this->belongsTo(User::class, 'staf_gudang_id');
    }
}
