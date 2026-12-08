<?php

namespace App\Models;

use App\Enums\BugSeverity;
use App\Enums\BugStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BugReport extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'severity' => BugSeverity::class,
            'status' => BugStatus::class,
        ];
    }

    public function reporter(): BelongsTo
    {
        return $this->BelongsTo(ManagedAccount::class, 'reporter_id');
    }

    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when(
                ! empty($filters['severity']) && $filters['severity'] !== 'all',
                fn (Builder $q) => $q->where('severity', $filters['severity'])
            )
            ->when(
                ! empty($filters['status']) && $filters['status'] !== 'all',
                fn (Builder $q) => $q->where('status', $filters['status'])
            );
    }
}
