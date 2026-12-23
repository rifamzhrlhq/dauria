<?php

namespace App\Models;

use App\Enums\CancelReason;
use App\Enums\PickupStatus;
use App\Enums\SubmissionStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PickupTask extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => PickupStatus::class,
            'cancel_reason' => CancelReason::class,
            'scheduled_at' => 'datetime',
            'started_at' => 'datetime',
            'picked_up_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'distance_km' => 'decimal:2',
        ];
    }

    public function submission(): BelongsTo
    {
        return $this->belongsTo(TextileSubmission::class, 'textile_submission_id');
    }

    public function kurir(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'courier_id');
    }

    public function statusLogs(): HasMany
    {
        return $this->hasMany(PickupStatusLog::class)->orderBy('id');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(PickupPhoto::class);
    }

    public function communications(): HasMany
    {
        return $this->hasMany(PickupCommunication::class)->orderBy('id');
    }

    public function scopeForKurir(Builder $q, int $kurirId): Builder
    {
        return $q->where('courier_id', $kurirId);
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->whereIn('status', [
            PickupStatus::ASSIGNED, PickupStatus::ON_THE_WAY, PickupStatus::DELIVERING,
        ]);
    }

    public function scopeHistory(Builder $q): Builder
    {
        return $q->whereIn('status', [PickupStatus::COMPLETED, PickupStatus::CANCELLED]);
    }

    public function hasPhoto(string $type): bool
    {
        return $this->photos()->where('type', $type)->exists();
    }

    /** Maju ke status berikutnya sesuai alur FR-18. */
    public function advance(ManagedAccount $actor): void
    {
        DB::transaction(function () use ($actor) {
            // kunci baris: klik ganda tidak bisa melompati dua status
            $task = static::whereKey($this->id)->lockForUpdate()->firstOrFail();

            $next = $task->status->next();
            if (! $next) {
                throw ValidationException::withMessages([
                    'status' => 'Tugas ini sudah tidak bisa dilanjutkan.',
                ]);
            }

            if ($next === PickupStatus::DELIVERING && ! $task->hasPhoto('pickup')) {
                throw ValidationException::withMessages([
                    'status' => 'Unggah foto bukti pickup terlebih dahulu.',
                ]);
            }
            if ($next === PickupStatus::COMPLETED && ! $task->hasPhoto('handover')) {
                throw ValidationException::withMessages([
                    'status' => 'Unggah foto serah terima di Sorting Hub terlebih dahulu.',
                ]);
            }

            $timestampColumn = match ($next) {
                PickupStatus::ON_THE_WAY => 'started_at',
                PickupStatus::DELIVERING => 'picked_up_at',
                PickupStatus::COMPLETED => 'completed_at',
            };

            $from = $task->status;
            $task->update(['status' => $next, $timestampColumn => now()]);
            $task->statusLogs()->create([
                'from_status' => $from->value,
                'to_status' => $next->value,
                'changed_by' => $actor->id,
            ]);
            
            if ($next === PickupStatus::DELIVERING) {
                TextileSubmission::whereKey($task->textile_submission_id)
                    ->update(['status' => SubmissionStatus::IN_TRANSIT->value]);
            }
                // COMPLETED: status pengajuan tetap in_transit, hub yang memverifikasi

            if ($next === PickupStatus::COMPLETED) {
                // Barang sudah diserahkan ke Sorting Hub
                TextileSubmission::whereKey($task->textile_submission_id)
                    ->update(['status' => SubmissionStatus::AT_HUB->value]);

                CourierProfile::where('managed_account_id', $task->courier_id)
                    ->increment('total_completed');
                    
                $stillActiveToday = static::forKurir($task->courier_id)
                    ->active()->scheduledToday()->exists();
                if (! $stillActiveToday) {
                    CourierProfile::where('managed_account_id', $task->courier_id)
                        ->update(['availability' => 'available']);
                }
            }

            $this->setRawAttributes($task->fresh()->getAttributes(), true);
        });
    }
    
    public function scopeScheduledToday(Builder $q): Builder
    {
        return $q->whereHas('submission', fn (Builder $sub) =>
            $sub->whereDate('pickup_schedule', today())
        );
    }

    /** FR-21: tandai gagal / batal dengan alasan. */
    public function cancel(ManagedAccount $actor, CancelReason $reason, ?string $note = null): void
    {
        DB::transaction(function () use ($actor, $reason, $note) {
            $task = static::whereKey($this->id)->lockForUpdate()->firstOrFail();

            if (! $task->status->isCancellable()) {
                throw ValidationException::withMessages([
                    'reason' => 'Tugas pada status ini tidak dapat dibatalkan.',
                ]);
            }

            $from = $task->status;
            $task->update([
                'status' => PickupStatus::CANCELLED,
                'cancelled_at' => now(),
                'cancel_reason' => $reason,
                'cancel_note' => $note,
            ]);
            $task->statusLogs()->create([
                'from_status' => $from->value,
                'to_status' => PickupStatus::CANCELLED->value,
                'changed_by' => $actor->id,
                'note' => $reason->label() . ($note ? " - {$note}" : ''),
            ]);
            
            $submissionStatus = $reason === CancelReason::CUSTOMER_CANCELLED
                ? SubmissionStatus::CANCELLED
                : SubmissionStatus::PENDING; // dicarikan kurir lain oleh sistem

            TextileSubmission::whereKey($task->textile_submission_id)
                ->update(['status' => $submissionStatus->value]);
                
            $stillActiveToday = static::forKurir($task->courier_id)
                ->active()->scheduledToday()->exists();
            if (! $stillActiveToday) {
                CourierProfile::where('managed_account_id', $task->courier_id)
                    ->update(['availability' => 'available']);
            }

            $this->setRawAttributes($task->fresh()->getAttributes(), true);
        });
    }
}