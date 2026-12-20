<?php

namespace App\Enums;

enum CancelReason: string
{
    case CUSTOMER_ABSENT = 'customer_absent';
    case CUSTOMER_CANCELLED = 'customer_cancelled';
    case WRONG_ADDRESS = 'wrong_address';
    case VEHICLE_ISSUE = 'vehicle_issue';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::CUSTOMER_ABSENT => 'Pelanggan tidak ada di tempat',
            self::CUSTOMER_CANCELLED => 'Pelanggan membatalkan',
            self::WRONG_ADDRESS => 'Alamat tidak ditemukan / salah',
            self::VEHICLE_ISSUE => 'Kendala kendaraan',
            self::OTHER => 'Lainnya',
        };
    }

    public static function options(): array
    {
        return array_map(
            fn (self $r) => ['value' => $r->value, 'label' => $r->label()],
            self::cases()
        );
    }
}