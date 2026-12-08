<?php

namespace App\Models;

use App\Enums\RedemptionStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use LogicException;

class VoucherRedemption extends Model
{
    protected $fillable = [
        'redemption_code',
        'consumer_id',
        'voucher_id',
        'points_spent',
        'status',
        'redeemed_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => RedemptionStatus::class,
            'points_spent' => 'integer',
            'redeemed_at' => 'datetime',
        ];
    }

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'consumer_id');
    }

    public function voucher(): BelongsTo
    {
        return $this->belongsTo(Voucher::class, 'voucher_id');
    }

    public function scopeForConsumer(Builder $query, int $consumerId): Builder
    {
        return $query->where('consumer_id', $consumerId);
    }

    public static function generateUniqueCode(): string
    {
        do {
            $code = 'RDM-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5));
        } while (self::where('redemption_code', $code)->exists());

        return $code;
    }

    /**
     * Aturan BR-PNT-02 & BR-PNT-03: Penukaran poin menjadi voucher dengan database transaction.
     */
    public static function redeemVoucher(int $consumerId, int $voucherId): self
    {
        return DB::transaction(function () use ($consumerId, $voucherId) {
            /** @var ManagedAccount $consumer */
            $consumer = ManagedAccount::whereKey($consumerId)->lockForUpdate()->firstOrFail();

            /** @var Voucher $voucher */
            $voucher = Voucher::whereKey($voucherId)->lockForUpdate()->firstOrFail();

            if (! $voucher->is_active) {
                throw new LogicException('Voucher ini sudah tidak aktif.');
            }

            if ($voucher->valid_until && $voucher->valid_until->isPast()) {
                throw new LogicException('Masa berlaku voucher ini telah berakhir.');
            }

            if ((int) $voucher->stock_quota <= 0) {
                throw new LogicException('Kuota penukaran voucher ini sudah habis.');
            }

            if ($consumer->points_balance < $voucher->points_required) {
                throw new LogicException('Saldo Dauria Poin Anda tidak mencukupi untuk menukarkan voucher ini.');
            }

            $consumer->decrement('points_balance', $voucher->points_required);
            $voucher->decrement('stock_quota', 1);

            if (Schema::hasColumn('vouchers', 'redeemed_count')) {
                $voucher->increment('redeemed_count', 1);
            }

            return self::create([
                'redemption_code' => self::generateUniqueCode(),
                'consumer_id' => $consumer->id,
                'voucher_id' => $voucher->id,
                'points_spent' => $voucher->points_required,
                'status' => RedemptionStatus::ACTIVE,
                'redeemed_at' => now(),
            ]);
        });
    }
}