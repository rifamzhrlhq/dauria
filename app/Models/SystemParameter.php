<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class SystemParameter extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public static function updateBatch(array $parameters): void
    {
        DB::transaction(function () use ($parameters) {
            foreach ($parameters as $param) {
                self::where('key', $param['key'])
                    ->update(['value' => $param['value']]);
            }
        });
    }

    public static function getValue(string $key, mixed $default = null): mixed
    {
        $record = static::where('key', $key)->first();

        return $record !== null ? $record->value : $default;
    }
}
