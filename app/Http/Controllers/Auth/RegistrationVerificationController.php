<?php

namespace App\Http\Controllers\Auth;

use App\Enums\AccountStatus;
use App\Http\Controllers\Controller;
use App\Models\ManagedAccount;
use App\Services\OtpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationVerificationController extends Controller
{
    private const SESSION_KEY = 'register_verify.account_id';

    public function show(Request $request, OtpService $otp): Response|RedirectResponse
    {
        $account = $this->pendingAccount($request);
        if (! $account) {
            return redirect()->route('register');
        }

        return Inertia::render('Auth/VerifyRegistration', [
            'maskedEmail'       => $otp->maskEmail($account->email),
            'status'            => session('status'),
            'resendAvailableIn' => $otp->secondsUntilResend($account, OtpService::PURPOSE_EMAIL_VERIFICATION),
        ]);
    }

    public function verify(Request $request, OtpService $otp): RedirectResponse
    {
        $request->validate(['code' => ['required', 'digits:6']]);

        $account = $this->pendingAccount($request);
        if (! $account) {
            return redirect()->route('register');
        }

        $result = $otp->verify($account, OtpService::PURPOSE_EMAIL_VERIFICATION, $request->input('code'));

        if ($result !== OtpService::OK) {
            $messages = [
                OtpService::INVALID => 'Kode OTP salah.',
                OtpService::EXPIRED => 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang kode.',
                OtpService::MISSING => 'Kode OTP tidak ditemukan. Silakan kirim ulang kode.',
                OtpService::LOCKED  => 'Terlalu banyak percobaan salah. Silakan kirim ulang kode.',
            ];

            return back()->withErrors(['code' => $messages[$result]]);
        }

        // Step 9: aktifkan akun
        $account->forceFill([
            'email_verified_at' => now(),
            'status'            => AccountStatus::ACTIVE,
        ])->save();

        $request->session()->forget(self::SESSION_KEY);

        // Step 10-11
        return redirect()->route('login')
            ->with('status', 'Registrasi berhasil. Silakan masuk dengan akun Anda.');
    }

    public function resend(Request $request, OtpService $otp): RedirectResponse
    {
        $account = $this->pendingAccount($request);
        if (! $account) {
            return redirect()->route('register');
        }

        try {
            $code = $otp->sendEmailVerification($account);
        } catch (\Throwable $e) {
            report($e);

            return back()->withErrors(['resend' => 'Gagal mengirim email. Coba lagi sebentar.']);
        }

        if ($code === null) {
            $wait = $otp->secondsUntilResend($account, OtpService::PURPOSE_EMAIL_VERIFICATION);

            return back()->withErrors(['resend' => "Tunggu {$wait} detik sebelum meminta kode baru."]);
        }

        return back()->with('status', 'Kode OTP baru telah dikirim ke email Anda.');
    }

    public function cancel(Request $request): RedirectResponse
    {
        $request->session()->forget(self::SESSION_KEY);

        return redirect()->route('register');
    }

    private function pendingAccount(Request $request): ?ManagedAccount
    {
        $id = $request->session()->get(self::SESSION_KEY);

        return $id
            ? ManagedAccount::where('id', $id)->where('status', AccountStatus::PENDING)->first()
            : null;
    }
}