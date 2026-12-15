<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WarehouseTextile extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'available_quantity' => 'integer',
            'available_weight_kg' => 'float',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TextileCategory::class, 'textile_category_id');
    }

    public function isAvailable(): bool
    {
        return $this->availability_status !== 'out_of_stock'
            && ($this->available_quantity > 0 || $this->available_weight_kg > 0);
    }

    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when(
                ! empty($filters['type']) && $filters['type'] !== 'all',
                fn (Builder $q) => $q->where('allocation_type', $filters['type'])
            )
            ->when(
                ! empty($filters['status']) && $filters['status'] !== 'all',
                fn (Builder $q) => $q->where('availability_status', $filters['status'])
            )
            ->when(
                ! empty($filters['search']),
                fn (Builder $q) => $q->where(function (Builder $sub) use ($filters) {
                    $kw = '%' . $filters['search'] . '%';
                    $sub->where('material', 'like', $kw)
                        ->orWhere('textile_code', 'like', $kw)
                        ->orWhere('description', 'like', $kw);
                })
            );
    }
}
