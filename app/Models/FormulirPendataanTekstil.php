<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FormulirPendataanTekstil extends Model
{
    protected $table = 'formulir_pendataan_tekstil';

    protected $fillable = [
        'textile_submission_id',
        'konsumen_id',
        'kode_formulir',
        'estimasi_berat',
        'berat_aktual',
        'foto_tumpukan',
        'metode_pengiriman',
        'status_verifikasi',
        'status_transaksi',
        'catatan_tambahan',
    ];

    public function textileSubmission(): BelongsTo
    {
        return $this->belongsTo(TextileSubmission::class, 'textile_submission_id');
    }

    public function konsumen(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'konsumen_id');
    }

    public function peringatan(): HasMany
    {
        return $this->hasMany(PeringatanKonsumen::class, 'formulir_id');
    }
}
