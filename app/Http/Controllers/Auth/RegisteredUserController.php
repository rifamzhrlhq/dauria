<?php

namespace App\Http\Controllers\Auth;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ManagedAccount;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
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

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:150',
            'email' => 'required|string|lowercase|email|max:150|unique:managed_accounts,email',
            'phone' => 'required|string|max:25|unique:managed_accounts,phone',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $account = ManagedAccount::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $this->normalizePhone($request->phone),
            'password' => $request->password, 
            'role' => UserRole::CONSUMER,      
            'status' => AccountStatus::ACTIVE,
            'email_verified_at' => now(),      
        ]);

        // event(new Registered($account));

        // Auth::login($account);

        return redirect()->route('login')->with('status', 'Registrasi berhasil. Silakan masuk dengan akun Anda.');
    }
}
