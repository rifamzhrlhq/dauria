<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetOtpMail;
use App\Models\ManagedAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetOtpController extends Controller
{
    public function showRequestForm(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendOtp(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
        ]);

        $account = ManagedAccount::where('email', strtolower(trim($validated['email'])))->first();

        if (! $account) {
            throw ValidationException::withMessages([
                'email' => 'Email tidak terdaftar pada sistem Dauria.',
            ]);
        }

        $this->ensureNotRateLimited($account);

        $account->otps()->where('purpose', 'password_reset')->delete();

        $code = $this->generateCode();

        $account->otps()->create([
            'code' => $code,
            'purpose' => 'password_reset',
            'expires_at' => now()->addMinutes(10),
        ]);

        $this->sendOtpMail($account, $code);

        $request->session()->forget([
            'password_reset.otp_verified',
            'password_reset.otp_id',
        ]);
        $request->session()->put('password_reset.account_id', $account->id);

        return redirect()->route('password.reset.form');
    }

    public function showResetForm(Request $request): Response|RedirectResponse
    {
        $account = $this->resolveSessionAccount($request);

        if (! $account) {
            return redirect()->route('password.request')
                ->with('status', 'Sesi reset password sudah berakhir. Silakan minta kode baru.');
        }

        $otpVerified = (bool) $request->session()->get('password_reset.otp_verified', false);

        // Hanya untuk mode pengembangan: tampilkan kode OTP terbaru + tombol salin
        $devOtp = null;
        if (app()->environment('local') || config('app.debug')) {
            $devOtp = $account->otps()
                ->where('purpose', 'password_reset')
                ->whereNull('verified_at')
                ->latest()
                ->value('code');
        }

        return Inertia::render('Auth/ResetPasswordOtp', [
            'maskedEmail' => $this->maskEmail($account->email),
            'status' => session('status'),
            'otpVerified' => $otpVerified,
            'devOtp' => $devOtp,
        ]);
    }

    public function verifyOtp(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'size:6', 'regex:/^[0-9]{6}$/'],
        ]);

        $account = $this->resolveSessionAccount($request);

        if (! $account) {
            throw ValidationException::withMessages([
                'code' => 'Sesi reset sudah berakhir. Silakan mulai dari halaman lupa password.',
            ]);
        }

        $otp = $account->otps()
            ->where('purpose', 'password_reset')
            ->where('code', $validated['code'])
            ->whereNull('verified_at')
            ->latest()
            ->first();

        if (! $otp) {
            throw ValidationException::withMessages([
                'code' => 'Kode OTP tidak valid.',
            ]);
        }

        if ($otp->expires_at->isPast()) {
            throw ValidationException::withMessages([
                'code' => 'Kode OTP sudah kedaluwarsa. Silakan minta kode baru.',
            ]);
        }

        $request->session()->put('password_reset.otp_verified', true);
        $request->session()->put('password_reset.otp_id', $otp->id);

        return redirect()->route('password.reset.form')
            ->with('status', 'Kode OTP valid. Silakan buat password baru Anda.');
    }

    public function resendOtp(Request $request): RedirectResponse
    {
        $account = $this->resolveSessionAccount($request);

        if (! $account) {
            return redirect()->route('password.request')
                ->with('status', 'Sesi reset password sudah berakhir. Silakan minta kode baru.');
        }

        $recent = $account->otps()
            ->where('purpose', 'password_reset')
            ->where('created_at', '>', now()->subSeconds(60))
            ->exists();

        if ($recent) {
            throw ValidationException::withMessages([
                'resend' => 'Mohon tunggu sebentar sebelum meminta kode baru.',
            ]);
        }

        $account->otps()->where('purpose', 'password_reset')->delete();

        $code = $this->generateCode();

        $account->otps()->create([
            'code' => $code,
            'purpose' => 'password_reset',
            'expires_at' => now()->addMinutes(10),
        ]);

        $this->sendOtpMail($account, $code);

        $request->session()->forget([
            'password_reset.otp_verified',
            'password_reset.otp_id',
        ]);

        return redirect()->route('password.reset.form')
            ->with('status', 'Kode OTP baru telah dikirim ke email Anda.');
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $account = $this->resolveSessionAccount($request);

        if (! $account) {
            throw ValidationException::withMessages([
                'password' => 'Sesi reset sudah berakhir. Silakan mulai dari halaman lupa password.',
            ]);
        }

        if (! $request->session()->get('password_reset.otp_verified')) {
            throw ValidationException::withMessages([
                'code' => 'Verifikasi kode OTP terlebih dahulu.',
            ]);
        }

        $otpId = $request->session()->get('password_reset.otp_id');
        $otp = $otpId
            ? $account->otps()->whereKey($otpId)->whereNull('verified_at')->first()
            : null;

        if (! $otp || $otp->expires_at->isPast()) {
            $request->session()->forget([
                'password_reset.otp_verified',
                'password_reset.otp_id',
            ]);

            throw ValidationException::withMessages([
                'code' => 'Kode OTP sudah tidak berlaku. Silakan minta kode baru.',
            ]);
        }

        $account->update(['password' => $validated['password']]);
        $otp->update(['verified_at' => now()]);

        $request->session()->forget([
            'password_reset.account_id',
            'password_reset.otp_verified',
            'password_reset.otp_id',
        ]);

        return redirect()->route('login')
            ->with('status', 'Password berhasil diubah. Silakan masuk dengan password baru Anda.');
    }

    public function cancelReset(Request $request): RedirectResponse
    {
        $request->session()->forget([
            'password_reset.account_id',
            'password_reset.otp_verified',
            'password_reset.otp_id',
        ]);

        return redirect()->route('password.request')
            ->with('status', 'Reset password dibatalkan.');
    }

    private function ensureNotRateLimited(ManagedAccount $account): void
    {
        $recent = $account->otps()
            ->where('purpose', 'password_reset')
            ->where('created_at', '>', now()->subSeconds(60))
            ->exists();

        if ($recent) {
            throw ValidationException::withMessages([
                'email' => 'Mohon tunggu sebentar sebelum meminta kode baru.',
            ]);
        }
    }

    private function generateCode(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    private function sendOtpMail(ManagedAccount $account, string $code): void
    {
        try {
            Mail::to($account->email)->send(
                new PasswordResetOtpMail($code, $account->name, 10)
            );
        } catch (\Throwable $e) {
            Log::error('OTP: gagal kirim email', [
                'account_id' => $account->id,
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    private function resolveSessionAccount(Request $request): ?ManagedAccount
    {
        $id = $request->session()->get('password_reset.account_id');
        return $id ? ManagedAccount::find($id) : null;
    }

    private function maskEmail(string $email): string
    {
        [$local, $domain] = explode('@', $email, 2);
        $visible = substr($local, 0, 2);
        $masked = $visible . str_repeat('*', max(1, strlen($local) - 2));
        return $masked . '@' . $domain;
    }
}