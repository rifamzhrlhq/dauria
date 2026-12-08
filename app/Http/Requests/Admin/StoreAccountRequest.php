<?php

namespace App\Http\Requests\Admin;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', 'unique:managed_accounts,email'],
            'phone' => ['nullable', 'string', 'max:25'],
            'role' => ['required', Rule::in(array_column(UserRole::adminCreatable(), 'value'))],
            'status' => ['sometimes', Rule::enum(AccountStatus::class)],
            'password' => ['required', 'string', Password::min(8)],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.unique' => 'Alamat email ini sudah terdaftar di sistem Dauria.',
            'role.in' => 'Peran akun yang dipilih tidak valid untuk pembuatan oleh Admin.',
            'password.min' => 'Kata sandi minimal terdiri dari 8 karakter.',
        ];
    }
}