<?php

namespace App\Models;

use App\Enums\MaterialRequestStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;
use App\Models\WarehouseTextile;

class MaterialRequest extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::creating(function (self $req) {
            if (empty($req->request_code)) {
                $prefix = $req->is_reservation ? 'RSV-' : 'REQ-';
                $req->request_code = $prefix . now()->format('Y') . '-' . strtoupper(Str::random(5));
            }
        });
    }

    protected function casts(): array
    {
        return [
            'is_reservation' => 'boolean',
            'requested_quantity' => 'integer',
            'requested_weight_kg' => 'float',
            'status' => MaterialRequestStatus::class,
        ];
    }

    public function mitra(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'mitra_id');
    }

    public function stafGudangTextile(): BelongsTo
    {
        return $this->belongsTo(WarehouseTextile::class, 'warehouse_textile_id');
    }

    public function warehouseTextile(): BelongsTo
    {
        return $this->stafGudangTextile();
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TextileCategory::class, 'textile_category_id');
    }

    public function delivery(): HasOne
    {
        return $this->hasOne(TextileDelivery::class, 'material_request_id');
    }
}
