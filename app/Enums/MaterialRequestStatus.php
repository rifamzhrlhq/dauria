<?php

namespace App\Enums;

enum MaterialRequestStatus: string
{
    case DRAFT = 'draft';
    case SUBMITTED = 'submitted';
    case VALIDATING = 'validating';
    case MATCHED = 'matched';
    case RESERVED = 'reserved';
    case PROCESSING = 'processing';
    case IN_TRANSIT = 'in_transit';
    case RECEIVED = 'received';
    case VERIFIED = 'verified';
    case COMPLAINT_SUBMITTED = 'complaint_submitted';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Draf',
            self::SUBMITTED => 'Diajukan',
            self::VALIDATING => 'Validasi Stok',
            self::MATCHED => 'Stok Cocok',
            self::RESERVED => 'Menunggu Stok (Reservasi)',
            self::PROCESSING => 'Diproses Gudang',
            self::IN_TRANSIT => 'Dalam Pengiriman',
            self::RECEIVED => 'Tiba di Lokasi Mitra',
            self::VERIFIED => 'Terverifikasi Sesuai',
            self::COMPLAINT_SUBMITTED => 'Pengaduan Diajukan',
            self::CANCELLED => 'Dibatalkan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::VERIFIED, self::MATCHED => 'emerald',
            self::RESERVED, self::VALIDATING, self::PROCESSING => 'amber',
            self::IN_TRANSIT, self::RECEIVED => 'blue',
            self::SUBMITTED => 'indigo',
            self::COMPLAINT_SUBMITTED => 'rose',
            self::DRAFT, self::CANCELLED => 'slate',
        };
    }
}
