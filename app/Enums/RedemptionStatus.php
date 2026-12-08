<?php

namespace App\Enums;

enum RedemptionStatus: string
{
    case ACTIVE = 'active';
    case USED = 'used';
    case EXPIRED = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Siap Digunakan',
            self::USED => 'Sudah Terpakai',
            self::EXPIRED => 'Kedaluwarsa',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::ACTIVE => 'emerald',
            self::USED => 'slate',
            self::EXPIRED => 'rose',
        };
    }
}