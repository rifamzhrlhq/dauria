<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\ManagedAccount;

class PesanKomunikasi extends Model
{
    protected $table = 'pesan_komunikasi';

    protected $fillable = [
        'sender_id',
        'receiver_id',
        'permintaan_id',
        'pesan',
    ];

    public function sender(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'sender_id');
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'receiver_id');
    }
}
