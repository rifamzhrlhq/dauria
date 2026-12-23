<?php

namespace App\Models;

use App\Enums\CancelReason;
use App\Enums\DeliveryMethod;
use App\Enums\SubmissionStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use LogicException;

class TextileSubmission extends Model
{
    protected $fillable = [
        'submission_code',
        'konsumen_id',
        'textile_category_id',
        'sorting_hub_id',
        'delivery_method',
        'estimated_weight_grams',
        'actual_weight_grams',
        'pickup_address',
        'pickup_latitude',
        'pickup_longitude',
        'pickup_schedule',
        'photo_path',
        'status',
        'points_awarded',
        'notes',
        'cancel_reason',
        'cancel_note',
        'cancelled_at',
        'actual_weight_grams',
        'status',
        'points_awarded',
        'points_earned',
    ];

    protected function casts(): array
    {
        return [
            'delivery_method' => DeliveryMethod::class,
            'status' => SubmissionStatus::class,
            'estimated_weight_grams' => 'integer',
            'actual_weight_grams' => 'integer',
            'points_awarded' => 'integer',
            'pickup_schedule' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $submission) {
            if (empty($submission->submission_code)) {
                $submission->submission_code = self::generateUniqueCode();
            }
        });
    }

    public static function generateUniqueCode(): string
    {
        do {
            $code = 'SUB-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4));
        } while (self::where('submission_code', $code)->exists());

        return $code;
    }

    public function konsumen(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'konsumen_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TextileCategory::class, 'textile_category_id');
    }

    public function sortingHub(): BelongsTo
    {
        return $this->belongsTo(SortingHub::class, 'sorting_hub_id');
    }

    public function scopeForKonsumen(Builder $query, int $konsumenId): Builder
    {
        return $query->where('konsumen_id', $konsumenId);
    }

    public function scopeActiveTracking(Builder $query): Builder
    {
        return $query->whereIn('status', SubmissionStatus::activeStatuses());
    }

    public function scopeFilterStatus(Builder $query, ?string $status): Builder
    {
        return $query->when(
            ! empty($status) && $status !== 'all',
            fn(Builder $q) => $q->where('status', $status)
        );
    }

    /**
     * Estimasi perolehan poin berdasarkan berat estimasi (kg) * poin per kg kategori.
     */
    public function getEstimatedPointsAttribute(): int
    {
        if (! $this->relationLoaded('category') || ! $this->category) {
            return 0;
        }

        $weightInKg = $this->estimated_weight_grams / 1000;

        return (int) floor($weightInKg * $this->category->points_per_kg);
    }

    public function pickupTasks(): HasMany
    {
        return $this->hasMany(PickupTask::class, 'textile_submission_id')->orderBy('id');
    }

    public function currentPickupTask(): ?PickupTask
    {
        return $this->pickupTasks()
            ->orderByRaw("CASE WHEN status IN ('assigned','on_the_way','delivering') THEN 0 ELSE 1 END")
            ->orderByDesc('id')
            ->first();
    }

    public function cancelByConsumer(?CancelReason $reason = null, ?string $note = null): void
    {
        if (! $this->status->isCancellable()) {
            throw new LogicException('Pengajuan yang sudah dalam perjalanan atau selesai tidak dapat dibatalkan.');
        }

        $reason = $reason ?? CancelReason::CUSTOMER_CANCELLED;

        DB::transaction(function () use ($reason, $note) {
            $this->update([
                'status' => SubmissionStatus::CANCELLED,
                'cancel_reason' => $reason->value,
                'cancel_note' => $note,
                'cancelled_at' => now(),
            ]);

            PickupTask::where('textile_submission_id', $this->id)
                ->whereIn('status', ['assigned', 'on_the_way'])
                ->update([
                    'status' => 'cancelled',
                    'cancelled_at' => now(),
                    'cancel_reason' => 'customer_cancelled',
                    'cancel_note' => $reason->label() . ($note ? " - {$note}" : ''),
                ]);
        });
    }
}
