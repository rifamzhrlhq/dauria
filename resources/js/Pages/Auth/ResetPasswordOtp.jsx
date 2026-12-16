import { useRef, useState } from "react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import StatusAlert from "@/Components/Dauria/StatusAlert";
import StrengthMeter from "@/Components/Dauria/StrengthMeter";
import { Head, router, useForm } from "@inertiajs/react";

function validateCode(value) {
    if (!value) return "Kode OTP wajib diisi.";
    if (!/^\d{6}$/.test(value)) return "Kode OTP harus 6 digit angka.";
    return null;
}

function validatePassword(value) {
    if (!value) return "Password wajib diisi.";
    if (value.length < 8) return "Password minimal 8 karakter.";
    return null;
}

function validatePasswordConfirmation(password, confirmation) {
    if (!confirmation) return "Konfirmasi password wajib diisi.";
    if (password !== confirmation) return "Konfirmasi password tidak cocok.";
    return null;
}

function CheckIcon({ className = "h-4 w-4" }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
            />
        </svg>
    );
}

function LockIcon({ className }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
        </svg>
    );
}

function EyeIcon({ className }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
        </svg>
    );
}

function EyeOffIcon({ className }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
            />
        </svg>
    );
}

function ArrowLeftIcon({ className }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
        </svg>
    );
}

function CopyIcon({ className }) {
    return (
        <svg
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
        </svg>
    );
}

export default function ResetPasswordOtp({
    maskedEmail,
    status,
    otpVerified = false,
    devOtp = null,
}) {
    const codeForm = useForm({ code: "" });
    const passwordForm = useForm({ password: "", password_confirmation: "" });

    const [touchedCode, setTouchedCode] = useState(false);
    const [localCodeError, setLocalCodeError] = useState(null);
    const [touchedPassword, setTouchedPassword] = useState({
        password: false,
        password_confirmation: false,
    });
    const [localPasswordErrors, setLocalPasswordErrors] = useState({
        password: null,
        password_confirmation: null,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [resending, setResending] = useState(false);
    const [alertTick, setAlertTick] = useState(0); // memicu ulang StatusAlert walau teks sama
    const bumpAlert = () => setAlertTick((t) => t + 1);

    const inputRefs = useRef([]);

    const codeDigits = Array.from(
        { length: 6 },
        (_, i) => codeForm.data.code[i] || "",
    );

    const codeError = touchedCode
        ? localCodeError || codeForm.errors.code
        : codeForm.errors.code;
    const codeValid =
        touchedCode &&
        !localCodeError &&
        !codeForm.errors.code &&
        /^\d{6}$/.test(codeForm.data.code);

    const passwordError = touchedPassword.password
        ? localPasswordErrors.password || passwordForm.errors.password
        : passwordForm.errors.password;
    const confirmError = touchedPassword.password_confirmation
        ? localPasswordErrors.password_confirmation ||
          passwordForm.errors.password_confirmation
        : passwordForm.errors.password_confirmation;

    const passwordValid =
        touchedPassword.password &&
        !localPasswordErrors.password &&
        !passwordForm.errors.password &&
        passwordForm.data.password !== "";
    const confirmValid =
        touchedPassword.password_confirmation &&
        !localPasswordErrors.password_confirmation &&
        !passwordForm.errors.password_confirmation &&
        passwordForm.data.password_confirmation !== "";

    const inputBase =
        "block w-full rounded-xl border bg-white px-10 py-2.5 text-sm text-gray-800 shadow-sm transition focus:outline-none focus:ring-2";
    const inputNeutral =
        "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20";
    const inputInvalid =
        "border-rose-300 focus:border-rose-400 focus:ring-rose-200";
    const inputValid =
        "border-emerald-200 focus:border-emerald-300 focus:ring-emerald-100";

    const handleCodeChange = (index, value) => {
        const digit = value.replace(/\D/g, "").slice(-1);
        const arr = codeDigits.slice();
        arr[index] = digit;
        const newCode = arr.join("").slice(0, 6);
        codeForm.setData("code", newCode);
        if (touchedCode) setLocalCodeError(validateCode(newCode));
        if (digit && index < 5) inputRefs.current[index + 1]?.focus();
    };

    const handleCodeKeyDown = (index, e) => {
        if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
            e.preventDefault();
            const arr = codeDigits.slice();
            arr[index - 1] = "";
            const newCode = arr.join("").slice(0, 6);
            codeForm.setData("code", newCode);
            if (touchedCode) setLocalCodeError(validateCode(newCode));
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleCodePaste = (e) => {
        e.preventDefault();
        const pasted = (e.clipboardData.getData("text") || "")
            .replace(/\D/g, "")
            .slice(0, 6);
        if (!pasted) return;
        codeForm.setData("code", pasted);
        if (touchedCode) setLocalCodeError(validateCode(pasted));
        inputRefs.current[Math.min(pasted.length, 5)]?.focus();
    };

    const handleVerify = (e) => {
        e.preventDefault();
        const err = validateCode(codeForm.data.code);
        setTouchedCode(true);
        setLocalCodeError(err);
        if (err) return;
        codeForm.post(route("password.otp.verify"), {
            preserveScroll: true,
            onFinish: bumpAlert,
        });
    };

    const handleResend = () => {
        if (resending) return;
        setResending(true);
        router.post(
            route("password.otp.resend"),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setResending(false);
                    bumpAlert();
                },
            },
        );
    };

    const handlePasswordChange = (value) => {
        passwordForm.setData("password", value);
        setLocalPasswordErrors((prev) => {
            const next = { ...prev };
            if (touchedPassword.password)
                next.password = validatePassword(value);
            if (touchedPassword.password_confirmation) {
                next.password_confirmation = validatePasswordConfirmation(
                    value,
                    passwordForm.data.password_confirmation,
                );
            }
            return next;
        });
    };

    const handleConfirmChange = (value) => {
        passwordForm.setData("password_confirmation", value);
        if (touchedPassword.password_confirmation) {
            setLocalPasswordErrors((prev) => ({
                ...prev,
                password_confirmation: validatePasswordConfirmation(
                    passwordForm.data.password,
                    value,
                ),
            }));
        }
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        const errs = {
            password: validatePassword(passwordForm.data.password),
            password_confirmation: validatePasswordConfirmation(
                passwordForm.data.password,
                passwordForm.data.password_confirmation,
            ),
        };
        setTouchedPassword({ password: true, password_confirmation: true });
        setLocalPasswordErrors(errs);
        if (Object.values(errs).some(Boolean)) return;

        passwordForm.post(route("password.reset.submit"), {
            onFinish: () => {
                passwordForm.reset("password", "password_confirmation");
                bumpAlert();
            },
        });
    };

    const handleCancelReset = () => {
        setShowCancelModal(false);
        router.post(route("password.reset.cancel"));
    };

    return (
        <div className="relative h-dvh overflow-hidden bg-dauria-pine">
            <Head title="Reset Password - Dauria" />

            <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                    backgroundImage:
                        "radial-gradient(circle, white 1px, transparent 1px)",
                    backgroundSize: "26px 26px",
                }}
            />
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-dauria-sage/20 blur-3xl" />

            <div className="relative z-10 flex h-full items-center justify-center px-4 py-4">
                <div className="w-full max-w-md">
                    <div className="mb-4 flex items-center justify-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-sm font-bold text-white backdrop-blur-sm">
                            D
                        </div>
                        <span className="text-base font-bold tracking-tight text-white">
                            Dauria
                        </span>
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                            Keamanan
                        </span>
                    </div>

                    {/* max-h + overflow-y-auto = jaring pengaman utk layar sangat pendek */}
                    <div className="max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-2xl border border-white/10 bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-6">
                        {!otpVerified ? (
                            <>
                                <h2 className="text-xl font-bold text-dauria-pine">
                                    Verifikasi Kode OTP
                                </h2>
                                <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                                    Kode OTP telah dikirim ke{" "}
                                    <span className="break-all font-semibold text-dauria-pine">
                                        {maskedEmail || "email Anda"}
                                    </span>
                                    . Masukkan 6 digit kode untuk melanjutkan.
                                </p>

                                <StatusAlert
                                    message={status}
                                    trigger={alertTick}
                                />
                                <StatusAlert
                                    message={codeForm.errors.resend}
                                    variant="error"
                                    duration={6000}
                                    trigger={alertTick}
                                />

                                <form
                                    onSubmit={handleVerify}
                                    className="mt-4 space-y-4"
                                    noValidate
                                >
                                    <div>
                                        <InputLabel
                                            htmlFor="code"
                                            value="Kode OTP"
                                            className="text-xs font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="mt-1.5 grid grid-cols-6 gap-2">
                                            {codeDigits.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    ref={(el) =>
                                                        (inputRefs.current[
                                                            index
                                                        ] = el)
                                                    }
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete={
                                                        index === 0
                                                            ? "one-time-code"
                                                            : "off"
                                                    }
                                                    maxLength={1}
                                                    value={digit}
                                                    onChange={(e) =>
                                                        handleCodeChange(
                                                            index,
                                                            e.target.value,
                                                        )
                                                    }
                                                    onKeyDown={(e) =>
                                                        handleCodeKeyDown(
                                                            index,
                                                            e,
                                                        )
                                                    }
                                                    onPaste={handleCodePaste}
                                                    onFocus={(e) =>
                                                        e.target.select()
                                                    }
                                                    aria-label={`Digit ke-${index + 1}`}
                                                    className={`h-12 w-full rounded-xl border bg-white text-center text-xl font-bold tracking-widest text-dauria-pine shadow-sm transition focus:outline-none focus:ring-2 ${
                                                        codeError
                                                            ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
                                                            : codeValid
                                                              ? "border-emerald-200 focus:border-emerald-300 focus:ring-emerald-100"
                                                              : "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20"
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                        {codeError ? (
                                            <InputError
                                                message={codeError}
                                                className="mt-1.5 text-xs"
                                            />
                                        ) : (
                                            <p className="mt-1.5 text-[11px] text-dauria-sage">
                                                Masukkan 6 digit kode yang
                                                dikirim ke email Anda.
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={codeForm.processing}
                                        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-dauria-pine/90 focus:outline-none focus:ring-2 focus:ring-dauria-pine/30 disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {codeForm.processing ? (
                                            <>
                                                <svg
                                                    className="h-4 w-4 animate-spin"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                >
                                                    <circle
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeOpacity="0.25"
                                                        strokeWidth="3"
                                                    />
                                                    <path
                                                        d="M22 12a10 10 0 00-10-10"
                                                        stroke="currentColor"
                                                        strokeWidth="3"
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                                Memverifikasi…
                                            </>
                                        ) : (
                                            "Verifikasi Kode"
                                        )}
                                    </button>
                                </form>

                                <div className="mt-3 flex items-center justify-between text-xs">
                                    <span className="text-dauria-sage">
                                        Tidak menerima kode?
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        disabled={
                                            resending || codeForm.processing
                                        }
                                        className="font-semibold text-dauria-pine hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {resending
                                            ? "Mengirim ulang…"
                                            : "Kirim ulang kode"}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <h2 className="text-xl font-bold text-dauria-pine">
                                    Buat Password Baru
                                </h2>
                                <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                                    Buat password baru untuk akun Dauria Anda.
                                </p>

                                {/* Badge "Kode OTP terverifikasi" dihapus */}
                                <StatusAlert
                                    message={status}
                                    trigger={alertTick}
                                />
                                <StatusAlert
                                    message={passwordForm.errors.code}
                                    variant="error"
                                    duration={6000}
                                    trigger={alertTick}
                                />

                                <form
                                    onSubmit={handlePasswordSubmit}
                                    className="mt-4 space-y-3.5"
                                    noValidate
                                >
                                    {/* Password baru */}
                                    <div>
                                        <InputLabel
                                            htmlFor="password"
                                            value="Password Baru"
                                            className="text-xs font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${
                                                    passwordError
                                                        ? "text-rose-400"
                                                        : passwordValid
                                                          ? "text-emerald-500"
                                                          : "text-dauria-sage"
                                                }`}
                                            >
                                                <LockIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="password"
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="password"
                                                value={
                                                    passwordForm.data.password
                                                }
                                                autoComplete="new-password"
                                                isFocused
                                                onChange={(e) =>
                                                    handlePasswordChange(
                                                        e.target.value,
                                                    )
                                                }
                                                onBlur={() => {
                                                    setTouchedPassword(
                                                        (prev) => ({
                                                            ...prev,
                                                            password: true,
                                                        }),
                                                    );
                                                    setLocalPasswordErrors(
                                                        (prev) => ({
                                                            ...prev,
                                                            password:
                                                                validatePassword(
                                                                    passwordForm
                                                                        .data
                                                                        .password,
                                                                ),
                                                        }),
                                                    );
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${
                                                    passwordError
                                                        ? inputInvalid
                                                        : passwordValid
                                                          ? inputValid
                                                          : inputNeutral
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                tabIndex={-1}
                                                onClick={() =>
                                                    setShowPassword((v) => !v)
                                                }
                                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-dauria-sage transition hover:text-dauria-pine"
                                                aria-label={
                                                    showPassword
                                                        ? "Sembunyikan password"
                                                        : "Tampilkan password"
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOffIcon className="h-4 w-4" />
                                                ) : (
                                                    <EyeIcon className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        <StrengthMeter
                                            password={
                                                passwordForm.data.password
                                            } reserveSpace
                                        />
                                        {passwordError && (
                                            <InputError
                                                message={passwordError}
                                                className="mt-1 text-xs"
                                            />
                                        )}
                                    </div>

                                    {/* Konfirmasi */}
                                    <div>
                                        <InputLabel
                                            htmlFor="password_confirmation"
                                            value="Konfirmasi Password"
                                            className="text-xs font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${
                                                    confirmError
                                                        ? "text-rose-400"
                                                        : confirmValid
                                                          ? "text-emerald-500"
                                                          : "text-dauria-sage"
                                                }`}
                                            >
                                                <LockIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="password_confirmation"
                                                type={
                                                    showConfirm
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="password_confirmation"
                                                value={
                                                    passwordForm.data
                                                        .password_confirmation
                                                }
                                                autoComplete="new-password"
                                                onChange={(e) =>
                                                    handleConfirmChange(
                                                        e.target.value,
                                                    )
                                                }
                                                onBlur={() => {
                                                    setTouchedPassword(
                                                        (prev) => ({
                                                            ...prev,
                                                            password_confirmation: true,
                                                        }),
                                                    );
                                                    setLocalPasswordErrors(
                                                        (prev) => ({
                                                            ...prev,
                                                            password_confirmation:
                                                                validatePasswordConfirmation(
                                                                    passwordForm
                                                                        .data
                                                                        .password,
                                                                    passwordForm
                                                                        .data
                                                                        .password_confirmation,
                                                                ),
                                                        }),
                                                    );
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${
                                                    confirmError
                                                        ? inputInvalid
                                                        : confirmValid
                                                          ? inputValid
                                                          : inputNeutral
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                tabIndex={-1}
                                                onClick={() =>
                                                    setShowConfirm((v) => !v)
                                                }
                                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-dauria-sage transition hover:text-dauria-pine"
                                                aria-label={
                                                    showConfirm
                                                        ? "Sembunyikan konfirmasi password"
                                                        : "Tampilkan konfirmasi password"
                                                }
                                            >
                                                {showConfirm ? (
                                                    <EyeOffIcon className="h-4 w-4" />
                                                ) : (
                                                    <EyeIcon className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {confirmError ? (
                                            <InputError
                                                message={confirmError}
                                                className="mt-1 text-xs"
                                            />
                                        ) : (
                                            <p className="mt-1 text-[11px] text-dauria-sage">
                                                Ketik ulang password yang sama.
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={passwordForm.processing}
                                        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-dauria-pine/90 focus:outline-none focus:ring-2 focus:ring-dauria-pine/30 disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {passwordForm.processing ? (
                                            <>
                                                <svg
                                                    className="h-4 w-4 animate-spin"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                >
                                                    <circle
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeOpacity="0.25"
                                                        strokeWidth="3"
                                                    />
                                                    <path
                                                        d="M22 12a10 10 0 00-10-10"
                                                        stroke="currentColor"
                                                        strokeWidth="3"
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                                Menyimpan…
                                            </>
                                        ) : (
                                            "Simpan Password"
                                        )}
                                    </button>
                                </form>
                            </>
                        )}

                        <button
                            type="button"
                            onClick={() => setShowCancelModal(true)}
                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                            <ArrowLeftIcon className="h-4 w-4" />
                            Batalkan & kembali
                        </button>
                    </div>

                    <p className="mt-3 text-center text-[11px] text-white/60">
                        © {new Date().getFullYear()} Dauria — Logistik sirkular
                        tekstil berbasis digital.
                    </p>
                </div>
            </div>

            {showCancelModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
                        <h3 className="text-base font-bold text-dauria-pine">
                            Batalkan reset password?
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                            Anda akan kembali ke halaman lupa password. Kode OTP
                            yang sudah dikirim tidak akan berlaku.
                        </p>
                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowCancelModal(false)}
                                className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                                Lanjutkan
                            </button>
                            <button
                                type="button"
                                onClick={handleCancelReset}
                                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                            >
                                Ya, batalkan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
