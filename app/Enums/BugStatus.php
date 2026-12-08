<?php

namespace App\Enums;

enum BugStatus: string
{
    case OPEN = 'open';
    case IN_PROGRESS = 'in_progress';
    case RESOLVED = 'resolved';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::OPEN => 'Menunggu Tinjauan',
            self::IN_PROGRESS => 'Sedang Ditangani',
            self::RESOLVED => 'Terselesaikan',
            self::CLOSED => 'Ditutup',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::OPEN => 'rose',
            self::IN_PROGRESS => 'blue',
            self::RESOLVED => 'emerald',
            self::CLOSED => 'slate',
        };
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