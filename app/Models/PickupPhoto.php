<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class PickupPhoto extends Model
{
    protected $guarded = ['id'];

    protected $appends = ['url'];

    protected function url(): Attribute
    {
        return Attribute::get(function () {
            if (empty($this->path)) {
                return null;
            }

            return Storage::disk('public')->url($this->path);
        });
    }

    public function task(): BelongsTo
    {
        return $this->belongsTo(PickupTask::class, 'pickup_task_id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(ManagedAccount::class, 'uploaded_by');
    }
}