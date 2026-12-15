<?php

namespace App\Enums;

enum UserRole: string
{
    case ADMIN = 'admin';
    case KONSUMEN = 'konsumen';
    case KURIR = 'kurir';
    case STAF_GUDANG = 'staf_gudang';
    case MITRA = 'mitra';
    case CONSUMER = 'consumer';
    case COURIER = 'courier';
    case SORTING_HUB = 'sorting_hub';
    case WAREHOUSE = 'warehouse';
    case PARTNER = 'partner';

    public function label(): string
    {
        return match ($this) {
            self::ADMIN => 'Admin Sistem',
            self::KONSUMEN => 'Konsumen',
            self::KURIR => 'Kurir',
            self::SORTING_HUB => 'Sorting Hub',
            self::STAF_GUDANG => 'Staf Gudang',
            self::MITRA => 'Mitra',
            self::CONSUMER => 'consumer',
            self::COURIER => 'courier',
            self::WAREHOUSE => 'warehouse',
            self::PARTNER => 'partner',
        };
    }

    /**
     * Daftar role yang dapat didaftarkan oleh Admin melalui panel Manajemen Akun.
     *
     * @return array<int, self>
     */
    public static function adminCreatable(): array
    {
        return [
            self::KURIR,
            self::SORTING_HUB,
            self::STAF_GUDANG,
            self::MITRA,
            self::ADMIN,
            self::SORTING_HUB => 'Sorting Hub',
            self::COURIER => 'courier',
            self::WAREHOUSE => 'warehouse',
            self::PARTNER => 'partner',
            self::ADMIN => 'Admin Sistem',
        ];
    }

    /**
     * Format array siap pakai untuk dropdown/filter di frontend React.
     *
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $role) => [
                'value' => $role->value,
                'label' => $role->label(),
            ],
            self::cases()
        );
    }
}