<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PeringatanKonsumen extends Model
{
    protected $table = 'peringatan_konsumen';

    protected $fillable = [
        'formulir_id',
        'konsumen_id',
        'sorting_hub_id',
        'alasan_peringatan',
        'is_active',
    ];

    public function formulir(): BelongsTo
    {
        return $this->belongsTo(FormulirPendataanTekstil::class, 'formulir_id');
    }

    public function konsumen(): BelongsTo
    {
        return $this->belongsTo(User::class, 'konsumen_id');
    }

    public function sortingHub(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sorting_hub_id');
    }
}
