<?php

namespace App\Services;

use App\Mail\VerificationOtpMail;
use App\Models\AccountOtp;
use App\Models\ManagedAccount;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class OtpService
{
    public const PURPOSE_EMAIL_VERIFICATION = 'email_verification';
    public const PURPOSE_PASSWORD_RESET = 'password_reset';

    public const TTL_MINUTES = 10;
    public const MAX_ATTEMPTS = 5;
    public const RESEND_COOLDOWN = 60; // detik

    public const OK = 'ok';
    public const INVALID = 'invalid';
    public const EXPIRED = 'expired';
    public const LOCKED = 'locked';
    public const MISSING = 'missing';

    /** Sisa detik sebelum boleh kirim ulang (0 = boleh). */
    public function secondsUntilResend(ManagedAccount $account, string $purpose): int
    {
        $last = AccountOtp::where('managed_account_id', $account->id)
            ->where('purpose', $purpose)
            ->latest('id')
            ->first();

        if (! $last?->last_sent_at) {
            return 0;
        }

        $elapsed = now()->timestamp - $last->last_sent_at->timestamp;

        return max(0, self::RESEND_COOLDOWN - $elapsed);
    }

    /** Buat OTP baru. Return kode polos, atau null jika masih cooldown. */
    public function issue(ManagedAccount $account, string $purpose): ?string
    {
        if ($this->secondsUntilResend($account, $purpose) > 0) {
            return null;
        }

        return DB::transaction(function () use ($account, $purpose) {
            AccountOtp::where('managed_account_id', $account->id)
                ->where('purpose', $purpose)
                ->whereNull('verified_at')
                ->delete();

            $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            AccountOtp::create([
                'managed_account_id' => $account->id,
                'purpose'            => $purpose,
                'code_hash'          => Hash::make($code),
                'attempts'           => 0,
                'expires_at'         => now()->addMinutes(self::TTL_MINUTES),
                'last_sent_at'       => now(),
            ]);

            return $code;
        });
    }

    /** Buat OTP lalu kirim email. Return kode, atau null jika cooldown. */
    public function sendEmailVerification(ManagedAccount $account): ?string
    {
        $code = $this->issue($account, self::PURPOSE_EMAIL_VERIFICATION);

        if ($code === null) {
            return null;
        }

        Mail::to($account->email)->send(
            new VerificationOtpMail($account->name, $code, self::TTL_MINUTES)
        );

        return $code;
    }

    /** Cek kode. Return salah satu konstanta hasil di atas. */
    public function verify(ManagedAccount $account, string $purpose, string $code): string
    {
        return DB::transaction(function () use ($account, $purpose, $code) {
            $otp = AccountOtp::where('managed_account_id', $account->id)
                ->where('purpose', $purpose)
                ->whereNull('verified_at')
                ->latest('id')
                ->lockForUpdate()
                ->first();

            if (! $otp || ! $otp->code_hash) {
                return self::MISSING;
            }
            if ($otp->expires_at->isPast()) {
                return self::EXPIRED;
            }
            if ($otp->attempts >= self::MAX_ATTEMPTS) {
                return self::LOCKED;
            }

            if (! Hash::check($code, $otp->code_hash)) {
                $otp->increment('attempts');

                return $otp->attempts >= self::MAX_ATTEMPTS ? self::LOCKED : self::INVALID;
            }

            $otp->update(['verified_at' => now()]);

            return self::OK;
        });
    }

    public function maskEmail(string $email): string
    {
        [$local, $domain] = explode('@', $email, 2);

        return substr($local, 0, 2)
            . str_repeat('*', max(strlen($local) - 2, 1))
            . '@' . $domain;
    }
}