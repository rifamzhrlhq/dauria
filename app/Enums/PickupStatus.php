<?php

namespace App\Enums;

enum PickupStatus: string
{
    case ASSIGNED = 'assigned';
    case ON_THE_WAY = 'on_the_way';
    case DELIVERING = 'delivering';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::ASSIGNED => 'Ditugaskan',
            self::ON_THE_WAY => 'Sedang Berangkat',
            self::DELIVERING => 'Sedang Diantar',
            self::COMPLETED => 'Selesai',
            self::CANCELLED => 'Dibatalkan',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::ASSIGNED => 'amber',
            self::ON_THE_WAY => 'blue',
            self::DELIVERING => 'indigo',
            self::COMPLETED => 'emerald',
            self::CANCELLED => 'rose',
        };
    }

    public function next(): ?self
    {
        return match ($this) {
            self::ASSIGNED => self::ON_THE_WAY,
            self::ON_THE_WAY => self::DELIVERING,
            self::DELIVERING => self::COMPLETED,
            default => null,
        };
    }

    public function isActive(): bool
    {
        return in_array($this, [self::ASSIGNED, self::ON_THE_WAY, self::DELIVERING], true);
    }

    public function isCancellable(): bool
    {
        return in_array($this, [self::ASSIGNED, self::ON_THE_WAY], true);
    }
}