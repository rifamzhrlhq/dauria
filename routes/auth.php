<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\Auth\PasswordResetOtpController;
use App\Http\Controllers\Auth\RegistrationVerificationController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('register', [RegisteredUserController::class, 'create'])->name('register');

    Route::post('register', [RegisteredUserController::class, 'store']);

    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');

    Route::post('login', [AuthenticatedSessionController::class, 'store']);

    Route::get('forgot-password', [PasswordResetOtpController::class, 'showRequestForm'])
        ->name('password.request');
    Route::post('forgot-password', [PasswordResetOtpController::class, 'sendOtp'])
        ->name('password.otp.send');

    Route::get('forgot-password/reset', [PasswordResetOtpController::class, 'showResetForm'])
        ->name('password.reset.form');
    Route::post('forgot-password/reset', [PasswordResetOtpController::class, 'resetPassword'])
        ->name('password.reset.submit');

    Route::post('forgot-password/verify-otp', [PasswordResetOtpController::class, 'verifyOtp'])
        ->name('password.otp.verify');
    Route::post('forgot-password/resend-otp', [PasswordResetOtpController::class, 'resendOtp'])
        ->name('password.otp.resend');
    Route::post('forgot-password/cancel', [PasswordResetOtpController::class, 'cancelReset'])
        ->name('password.reset.cancel');

    Route::get('register/verify', [RegistrationVerificationController::class, 'show'])
        ->name('register.verify.show');
    Route::post('register/verify', [RegistrationVerificationController::class, 'verify'])
        ->middleware('throttle:10,1')
        ->name('register.verify.submit');
    Route::post('register/verify/resend', [RegistrationVerificationController::class, 'resend'])
        ->middleware('throttle:5,10')
        ->name('register.verify.resend');
    Route::post('register/verify/cancel', [RegistrationVerificationController::class, 'cancel'])
        ->name('register.verify.cancel');
});

Route::middleware('auth')->group(function () {
    Route::get('verify-email', EmailVerificationPromptController::class)
        ->name('verification.notice');

    Route::get('verify-email/{id}/{hash}', VerifyEmailController::class)
        ->middleware(['signed', 'throttle:6,1'])
        ->name('verification.verify');

    Route::post('email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('verification.send');

    Route::get('confirm-password', [ConfirmablePasswordController::class, 'show'])
        ->name('password.confirm');

    Route::post('confirm-password', [ConfirmablePasswordController::class, 'store']);

    Route::put('password', [PasswordController::class, 'update'])->name('password.update');

    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
});
