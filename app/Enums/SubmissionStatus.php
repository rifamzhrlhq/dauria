<?php

namespace App\Enums;

enum SubmissionStatus: string
{
    case PENDING = 'pending';
    case COURIER_ASSIGNED = 'courier_assigned';
    case IN_TRANSIT = 'in_transit';
    case VERIFIED = 'verified';
    case REJECTED = 'rejected';
    case CANCELLED = 'cancelled';
    case AT_HUB = 'at_hub';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Menunggu Konfirmasi',
            self::COURIER_ASSIGNED => 'Kurir Ditugaskan',
            self::IN_TRANSIT => 'Dalam Perjalanan ke Hub',
            self::AT_HUB => 'Diterima di Sorting Hub',
            self::VERIFIED => 'Terverifikasi & Poin Masuk',
            self::REJECTED => 'Ditolak Hub',
            self::CANCELLED => 'Dibatalkan',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::PENDING => 'amber',
            self::COURIER_ASSIGNED => 'blue',
            self::IN_TRANSIT => 'indigo',
            self::AT_HUB => 'amber',
            self::VERIFIED => 'emerald',
            self::REJECTED => 'rose',
            self::CANCELLED => 'slate',
        };
    }

    /**
     * Aturan BR-SUB-03: Konsumen hanya bisa membatalkan sebelum paket dibawa kurir.
     */
    public function isCancellable(): bool
    {
        return in_array($this, [
            self::PENDING,
            self::COURIER_ASSIGNED,
        ], true);
    }

    /**
     * Status yang masih berjalan aktif untuk ditampilkan di kartu pelacakan Dashboard.
     *
     * @return array<int, self>
     */
    public static function activeStatuses(): array
    {
        return [
            self::PENDING,
            self::COURIER_ASSIGNED,
            self::IN_TRANSIT,
            self::AT_HUB,
        ];
    }

    /**
     * @return array<int, array{value: string, label: string, color: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $status) => [
                'value' => $status->value,
                'label' => $status->label(),
                'color' => $status->badgeColor(),
            ],
            self::cases()
        );
    }
}