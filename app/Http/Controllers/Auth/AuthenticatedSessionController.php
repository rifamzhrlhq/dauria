<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Enums\AccountStatus;
use App\Services\OtpService;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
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
                $otp->sendEmailVerification($user);
            } catch (\Throwable $e) {
                report($e);
            }

            return redirect()->route('register.verify.show')
                ->with('status', 'Akun Anda belum diverifikasi. Masukkan kode OTP yang dikirim ke email Anda.');
        }

        $route = $user->dashboardRoute();

        // Role tanpa dashboard: jangan biarkan masuk (mencegah redirect loop)
        if (! $route) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'identifier' => 'Peran akun Anda belum memiliki halaman di sistem ini.',
            ]);
        }

        $request->session()->regenerate();

        return redirect()->route($route);
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();

        $role = $user?->role instanceof \App\Enums\UserRole
            ? $user->role->value
            : (string) $user?->role;
            
        \Log::info('LOGOUT CHECK', [
            'user_id' => $user?->id,
            'role' => $user?->role instanceof \App\Enums\UserRole
                ? $user->role->value
                : (string) $user?->role,
            'active_tasks' => $user ? \App\Models\PickupTask::forCourier($user->id)->active()->count() : null,
        ]);

        if (in_array($role, ['kurir', 'courier'], true)) {
            $hasActiveTasks = \App\Models\PickupTask::forCourier($user->id)->active()->exists();

            if ($hasActiveTasks) {
                return back()->with('error', 'Tidak dapat logout saat ada tugas aktif.');
            }
        }

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
