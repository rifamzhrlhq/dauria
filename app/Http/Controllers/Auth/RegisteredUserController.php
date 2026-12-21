<?php

namespace App\Http\Controllers\Auth;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ManagedAccount;
use App\Services\OtpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    private function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone);
        if (str_starts_with($digits, '62')) {
            $digits = '0' . substr($digits, 2);
        }
        return $digits;
    }

    private function isPendingConsumer(ManagedAccount $account): bool
    {
        return $account->status === AccountStatus::PENDING
            && $account->role === UserRole::CONSUMER;
    }

    /**
     * @throws ValidationException
     */
    public function store(Request $request, OtpService $otp): RedirectResponse
    {
        // Rapikan input dulu supaya validasi & cek duplikat memakai format yang sama
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
            'phone' => $this->normalizePhone((string) $request->input('phone')),
        ]);

        // Step 3: validasi kelengkapan & format (TANPA rule unique)
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:150', 'regex:/^[A-Za-z\s]+$/'],
            'email' => ['required', 'string', 'email', 'max:150'],
            'phone' => ['required', 'regex:/^08[0-9]{8,11}$/'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ], [
            'name.regex' => 'Nama hanya boleh berisi huruf dan spasi.',
            'phone.regex' => 'Gunakan nomor seluler Indonesia yang valid (diawali 08).',
        ]);

        // Step 4: cek email/telepon sudah terdaftar
        $byEmail = ManagedAccount::where('email', $data['email'])->first();
        $byPhone = ManagedAccount::where('phone', $data['phone'])->first();

        if ($byEmail && !$this->isPendingConsumer($byEmail)) {
            throw ValidationException::withMessages(['email' => 'Email sudah terdaftar.']);
        }
        if ($byPhone && $byPhone->id !== $byEmail?->id) {
            throw ValidationException::withMessages(['phone' => 'Nomor telepon sudah terdaftar.']);
        }

        // Akun pending dengan email yang sama dipakai ulang
        if ($byEmail) {
            $byEmail->update([
                'name' => $data['name'],
                'phone' => $data['phone'],
                'password' => $data['password'], // di-hash oleh cast 'hashed'
            ]);
            $account = $byEmail;
        } else {
            $account = ManagedAccount::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'password' => $data['password'],
                'role' => UserRole::CONSUMER,
                'status' => AccountStatus::PENDING,
                // email_verified_at sengaja kosong, diisi saat OTP benar
            ]);
        }

        // Step 5: kirim OTP
        $request->session()->put('register_verify.account_id', $account->id);

        try {
            $code = $otp->sendEmailVerification($account);
        } catch (\Throwable $e) {
            report($e);

            return redirect()->route('register.verify.show')
                ->withErrors(['resend' => 'Gagal mengirim email. Silakan kirim ulang kode.']);
        }

        return redirect()->route('register.verify.show')
            ->with('status', $code ? 'Kode OTP telah dikirim ke email Anda.' : null);
    }
}