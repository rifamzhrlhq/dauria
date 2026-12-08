<?php

namespace App\Enums;

enum DeliveryMethod: string
{
    case PICKUP = 'pickup';
    case SELF_DROPOFF = 'self_dropoff';

    public function label(): string
    {
        return match ($this) {
            self::PICKUP => 'Penjemputan Kurir (Pickup)',
            self::SELF_DROPOFF => 'Antar Mandiri ke Sorting Hub',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::PICKUP => 'Kurir Dauria akan menjemput paket tekstil ke alamat Anda (wajib memenuhi batas berat minimal).',
            self::SELF_DROPOFF => 'Antar paket tekstil secara langsung ke titik Sorting Hub terdekat tanpa batas berat minimal.',
        };
    }

    /**
     * @return array<int, array{value: string, label: string, description: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $method) => [
                'value' => $method->value,
                'label' => $method->label(),
                'description' => $method->description(),
            ],
            self::cases()
        );
    }
}