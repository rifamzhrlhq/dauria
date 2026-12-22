<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AccountOtp extends Model
{
    protected $guarded = ['id'];
    protected $hidden = ['code', 'code_hash'];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'verified_at' => 'datetime',
            'last_sent_at' => 'datetime',
            'attempts'     => 'integer',
        ];
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'managed_account_id');
    }
}