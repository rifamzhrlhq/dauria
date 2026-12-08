<?php

namespace App\Enums;

enum BugSeverity: string
{
    case LOW = 'low';
    case MEDIUM = 'medium';
    case HIGH = 'high';
    case CRITICAL = 'critical';

    public function label(): string
    {
        return match ($this) {
            self::LOW => 'Rendah',
            self::MEDIUM => 'Sedang',
            self::HIGH => 'Tinggi',
            self::CRITICAL => 'Prioritas',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::LOW => 'slate',
            self::MEDIUM => 'amber',
            self::HIGH => 'orange',
            self::CRITICAL => 'rose',
        };
    }

    /**
     * @return array<int, array{value: string, label: string, color: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $severity) => [
                'value' => $severity->value,
                'label' => $severity->label(),
                'color' => $severity->badgeColor(),
            ],
            self::cases()
        );
    }
}