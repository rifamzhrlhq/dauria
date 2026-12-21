<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }
}
