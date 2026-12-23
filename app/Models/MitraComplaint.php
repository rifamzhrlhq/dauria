<?php
// app/Models/MitraComplaint.php
namespace App\Models;

use App\Enums\ComplaintCategory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class MitraComplaint extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::creating(function (self $complaint) {
            if (empty($complaint->complaint_code)) {
                $complaint->complaint_code = 'CMP-' . now()->format('Y') . '-' . strtoupper(Str::random(5));
            }
        });
    }

    public function mitra(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'mitra_id');
    }

    protected function casts(): array
    {
        return [
            'category' => ComplaintCategory::class,
        ];
    }

    public function materialRequest(): BelongsTo
    {
        return $this->belongsTo(MaterialRequest::class, 'material_request_id');
    }

    public function delivery(): BelongsTo
    {
        return $this->belongsTo(TextileDelivery::class, 'textile_delivery_id');
    }
}
