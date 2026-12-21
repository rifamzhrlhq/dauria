<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Display the password reset link request view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming password reset link request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
{
    $request->validate([
        'identifier' => ['required', 'string'],
    ]);

    $identifier = $request->input('identifier');
    $account = null;

    if (filter_var($identifier, FILTER_VALIDATE_EMAIL)) {
        $account = ManagedAccount::where('email', $identifier)->first();
    } else {
        $digits = preg_replace('/\D+/', '', $identifier);
        if (str_starts_with($digits, '62')) {
            $digits = '0' . substr($digits, 2);
        }
        $account = ManagedAccount::where('phone', $digits)->first();
    }

    if ($account) {
        Password::sendResetLink(['email' => $account->email]);
    }

    // Selalu jawab dengan pesan sama (jangan bocorkan apakah akun ada)
    return back()->with('status', 'Jika akun terdaftar, tautan reset password telah dikirim.');
}
}
