<?php

namespace App\Models;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\AccountOtp;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ManagedAccount extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $guarded = ['id'];
    protected $hidden = ['password', 'remember_token'];

    protected static function booted(): void
    {
        static::creating(function (self $account) {
            if (empty($account->account_code)) {
                $account->account_code = 'ACC-' . strtoupper(Str::random(6));
            }
        });
    }

    protected function casts(): array
    {
        return [
            'role' => UserRole::class,
            'status' => AccountStatus::class,
            'password' => 'hashed',
            'points_balance' => 'integer',
        ];
    }

    public function textileSubmissions(): HasMany
    {
        return $this->hasMany(TextileSubmission::class, 'konsumen_id');
    }

    public function voucherRedemptions(): HasMany
    {
        return $this->hasMany(VoucherRedemption::class, 'konsumen_id');
    }

    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when(
                !empty($filters['role']) && $filters['role'] !== 'all',
                fn(Builder $q) => $q->where('role', $filters['role'])
            )
            ->when(
                !empty($filters['search']),
                fn(Builder $q) => $q->where(function (Builder $sub) use ($filters) {
                    $keyword = '%' . $filters['search'] . '%';
                    $sub->where('name', 'like', $keyword)
                        ->orWhere('email', 'like', $keyword);
                })
            );
    }

    public function toggleStatus(): self
    {
        if ($this->status === AccountStatus::PENDING) {
            return $this;
        }

        $this->update([
            'status' => $this->status === AccountStatus::ACTIVE
                ? AccountStatus::SUSPENDED
                : AccountStatus::ACTIVE,
        ]);

        return $this;
    }

    public function otps(): HasMany
    {
        return $this->hasMany(AccountOtp::class, 'managed_account_id');
    }
    
    public function courierProfile(): HasOne
    {
        return $this->hasOne(CourierProfile::class, 'managed_account_id');
    }

    public function pickupTasks(): HasMany
    {
        return $this->hasMany(PickupTask::class, 'kurir_id');
    }
    
    public function dashboardRoute(): ?string
    {
        $role = $this->role instanceof UserRole ? $this->role->value : (string) $this->role;

        return match ($role) {
            'admin' => 'admin.dashboard',
            'konsumen' => 'konsumen.dashboard',
            'mitra' => 'mitra.dashboard',
            'kurir' => 'kurir.dashboard',
            'sorting_hub' => 'sortinghub.verifikasi',
            'staf_gudang' => 'gudang.stok',
            default => null,
        };
    }
}