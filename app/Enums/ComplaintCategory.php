<?php

namespace App\Enums;

enum ComplaintCategory: string
{
    case NOT_RECEIVED = 'not_received';
    case QUANTITY_MISMATCH = 'quantity_mismatch';
    case CONDITION_MISMATCH = 'condition_mismatch';
    case DELIVERY_ISSUE = 'delivery_issue';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::NOT_RECEIVED => 'Tekstil Tidak Diterima',
            self::QUANTITY_MISMATCH => 'Jumlah / Berat Tidak Sesuai',
            self::CONDITION_MISMATCH => 'Kondisi / Grade Tekstil Tidak Sesuai',
            self::DELIVERY_ISSUE => 'Masalah Pengiriman / Keterlambatan',
            self::OTHER => 'Masalah Lainnya',
        };
    }

    public static function options(): array
    {
        return array_map(
            fn (self $cat) => ['value' => $cat->value, 'label' => $cat->label()],
            self::cases()
        );
    }
}
