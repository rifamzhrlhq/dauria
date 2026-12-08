<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class CirculationAnalyticsLog extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'record_date' => 'date',
            'collected_weight_grams' => 'integer',
            'sorted_weight_grams' => 'integer',
            'distributed_weight_grams' => 'integer',
            'total_points_issued' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TextileCategory::class, 'textile_category_id');
    }

    public static function getSummaryTotals(): array
    {
        $totals = self::query()
            ->selectRaw('
                COALESCE(SUM(collected_weight_grams), 0) as collected_grams,
                COALESCE(SUM(sorted_weight_grams), 0) as sorted_grams,
                COALESCE(SUM(distributed_weight_grams), 0) as distributed_grams,
                COALESCE(SUM(total_points_issued), 0) as points_issued
            ')
            ->first();

        return [
            'total_weight_kg' => round(($totals->collected_grams ?? 0) / 1000, 2),
            'sorted_kg' => round(($totals->sorted_grams ?? 0) / 1000, 2),
            'distributed_kg' => round(($totals->distributed_grams ?? 0) / 1000, 2),
            'total_points_issued' => (int) ($totals->points_issued ?? 0),
        ];
    }

    public static function getRecentTrend(int $days = 7): array
    {
        return self::query()
            ->selectRaw('
                record_date,
                COALESCE(SUM(collected_weight_grams), 0) as collected_grams,
                COALESCE(SUM(sorted_weight_grams), 0) as sorted_grams,
                COALESCE(SUM(distributed_weight_grams), 0) as distributed_grams
            ')
            ->groupBy('record_date')
            ->orderByDesc('record_date')
            ->limit($days)
            ->get()
            ->reverse()
            ->values()
            ->map(fn ($row) => [
                'date_label' => Carbon::parse($row->record_date)->format('d M'),
                'total_weight_kg' => round(((int) $row->collected_grams) / 1000, 2),
                'terpilah_kg' => round(((int) $row->sorted_grams) / 1000, 2),
                'tersalurkan_kg' => round(((int) $row->distributed_grams) / 1000, 2),
            ])
            ->all();
    }
}