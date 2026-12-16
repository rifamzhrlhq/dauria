<?php

namespace App\Http\Requests\Auth;

use App\Enums\AccountStatus;
use App\Services\OtpService;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\RedirectResponse;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'identifier' => [
                'required',
                'string',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (
                        filter_var($value, FILTER_VALIDATE_EMAIL)
                        || preg_match('/^08[0-9]{8,11}$/', $value)
                    ) {
                        return;
                    }

                    $fail('Masukkan email atau nomor telepon Indonesia yang valid.');
                },
            ],
            'password' => ['required', 'string'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $identifier = $this->input('identifier');

        if (is_string($identifier)) {
            $this->merge([
                'identifier' => $this->normalizeIdentifier($identifier),
            ]);
        }
    }

    private function normalizeIdentifier(string $identifier): string
    {
        $identifier = trim($identifier);

        if (filter_var($identifier, FILTER_VALIDATE_EMAIL)) {
            return strtolower($identifier);
        }

        // Normalize only phone strings, so alphabetic input cannot become a phone number.
        if (!preg_match('/^[+0-9().\s-]+$/', $identifier)) {
            return $identifier;
        }

        $digits = preg_replace('/\D+/', '', $identifier) ?? '';
        if (str_starts_with($digits, '62')) {
            $digits = '0' . substr($digits, 2);
        }

        return $digits;
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $identifier = $this->string('identifier')->toString();
        $field = filter_var($identifier, FILTER_VALIDATE_EMAIL) ? 'email' : 'phone';

        if (
            !Auth::attempt(
                [$field => $identifier, 'password' => $this->string('password')->toString()],
                $this->boolean('remember')
            )
        ) {
            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'identifier' => trans('auth.failed'),
            ]);
        }

        RateLimiter::clear($this->throttleKey());
    }

    public function store(LoginRequest $request, OtpService $otp): RedirectResponse
    {
        $request->authenticate();

        $user = $request->user();

        // Akun belum diverifikasi: batalkan login, arahkan ke halaman OTP
        if ($user->status === AccountStatus::PENDING) {
            Auth::guard('web')->logout();
            $request->session()->regenerate();
            $request->session()->put('register_verify.account_id', $user->id);

            try {
                $otp->sendEmailVerification($user); // dilewati otomatis jika masih cooldown
            } catch (\Throwable $e) {
                report($e);
            }

            return redirect()->route('register.verify.show')
                ->with('status', 'Akun Anda belum diverifikasi. Masukkan kode OTP yang dikirim ke email Anda.');
        }

        if (in_array($user->status, [AccountStatus::SUSPENDED, AccountStatus::INACTIVE], true)) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'identifier' => 'Akun Anda tidak aktif atau ditangguhkan. Hubungi admin.',
            ]);
        }

        $request->session()->regenerate();

        $role = $user->role instanceof \App\Enums\UserRole
            ? $user->role->value
            : (string) $user->role;

        if ($role === \App\Enums\UserRole::ADMIN->value) {
            return redirect()->route('admin.dashboard');
        }

        if (
            in_array($role, [
                \App\Enums\UserRole::KONSUMEN->value,
                \App\Enums\UserRole::CONSUMER->value,
            ], true)
        ) {
            return redirect()->route('konsumen.dashboard');
        }

        return redirect()->route('dashboard');
    }


    /**
     * Ensure the login request is not rate limited.
     *
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (!RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'identifier' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    /**
     * Get the rate limiting throttle key for the request.
     */
    public function throttleKey(): string
    {
        return Str::transliterate(
            Str::lower($this->string('identifier')) . '|' . $this->ip()
        );
    }
}
