import { useEffect, useState } from "react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Head, Link, useForm } from "@inertiajs/react";

function validateIdentifier(value) {
    if (!value || !value.trim()) return "Email atau nomor telepon wajib diisi.";
    const trimmed = value.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
    let digits = trimmed.replace(/\D+/g, "");
    if (digits.startsWith("62")) digits = "0" + digits.slice(2);
    if (/^08[0-9]{8,11}$/.test(digits)) return null;
    return "Format email atau nomor telepon Indonesia tidak valid.";
}

function validatePassword(value) {
    if (!value) return "Password wajib diisi.";
    if (value.length < 8) return "Password minimal 8 karakter.";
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

function IdentifierIcon({ type, className }) {
    if (type === "email") {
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
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
            </svg>
        );
    }
    if (type === "phone") {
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
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
            </svg>
        );
    }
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
        </svg>
    );
}

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        identifier: "",
        password: "",
    });

    const [touched, setTouched] = useState({
        identifier: false,
        password: false,
    });
    const [localErrors, setLocalErrors] = useState({
        identifier: null,
        password: null,
    });
    const [showPassword, setShowPassword] = useState(false);

    const identifierError = touched.identifier
        ? localErrors.identifier || errors.identifier
        : errors.identifier;
    const passwordError = touched.password
        ? localErrors.password || errors.password
        : errors.password;

    const identifierValid =
        touched.identifier &&
        !localErrors.identifier &&
        !errors.identifier &&
        data.identifier !== "";
    const passwordValid =
        touched.password &&
        !localErrors.password &&
        !errors.password &&
        data.password !== "";

    const identifierType = (() => {
        const v = (data.identifier || "").trim();
        if (!v) return "user";
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "email";
        if (/^[+0-9().\s-]+$/.test(v) && /\d/.test(v)) return "phone";
        return "user";
    })();

    const handleIdentifierChange = (value) => {
        setData("identifier", value);
        if (touched.identifier) {
            setLocalErrors((prev) => ({
                ...prev,
                identifier: validateIdentifier(value),
            }));
        }
    };

    const handlePasswordChange = (value) => {
        setData("password", value);
        if (touched.password) {
            setLocalErrors((prev) => ({
                ...prev,
                password: validatePassword(value),
            }));
        }
    };

    const submit = (e) => {
        e.preventDefault();

        const idErr = validateIdentifier(data.identifier);
        const pwErr = validatePassword(data.password);
        setTouched({ identifier: true, password: true });
        setLocalErrors({ identifier: idErr, password: pwErr });

        if (idErr || pwErr) return;

        post(route("login"), {
            onFinish: () => reset("password"),
        });
    };

    const inputBase =
        "block w-full rounded-xl border bg-white px-10 py-2.5 text-sm text-gray-800 shadow-sm transition focus:outline-none focus:ring-2";
    const inputNeutral =
        "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20";
    const inputInvalid =
        "border-rose-300 focus:border-rose-400 focus:ring-rose-200";
    const inputValid =
        "border-emerald-200 focus:border-emerald-300 focus:ring-emerald-100";

    const [statusMounted, setStatusMounted] = useState(Boolean(status));
    const [statusVisible, setStatusVisible] = useState(Boolean(status));

    useEffect(() => {
        if (!status) {
            setStatusMounted(false);
            setStatusVisible(false);
            return;
        }

        setStatusMounted(true);
        // beri satu frame agar transisi masuk sempat berjalan dari opacity-0
        const showTimer = setTimeout(() => setStatusVisible(true), 20);
        const hideTimer = setTimeout(() => setStatusVisible(false), 4000);
        const unmountTimer = setTimeout(
            () => setStatusMounted(false),
            4000 + 500,
        );

        return () => {
            clearTimeout(showTimer);
            clearTimeout(hideTimer);
            clearTimeout(unmountTimer);
        };
    }, [status]);

    return (
        <div className="min-h-screen bg-dauria-cream/70 lg:h-screen lg:overflow-hidden">
            <Head title="Masuk - Dauria" />

            <div className="grid min-h-screen lg:h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                {/* ===================== Brand Panel ===================== */}
                <aside className="relative hidden h-screen overflow-hidden bg-dauria-pine p-10 text-white lg:flex lg:flex-col lg:justify-between">
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.08]"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle, white 1px, transparent 1px)",
                            backgroundSize: "26px 26px",
                        }}
                    />
                    <div
                        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
                        style={{
                            background:
                                "radial-gradient(circle, #ffffff, transparent 70%)",
                        }}
                    />

                    <div className="relative">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-sm font-bold text-white backdrop-blur-sm">
                                D
                            </div>
                            <div>
                                <span className="text-base font-bold tracking-tight">
                                    Dauria
                                </span>
                                <span className="ml-2 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                                    Platform
                                </span>
                            </div>
                        </div>

                        <h1 className="mt-10 max-w-sm text-3xl font-bold leading-tight">
                            Selamat datang kembali di Dauria.
                        </h1>
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
                            Masuk untuk melanjutkan perjalanan sirkular
                            tekstilmu — pantau penyaluran, kelola setoran, dan
                            tukarkan poin reward.
                        </p>

                        <div className="mt-8 space-y-3 text-sm text-white/80">
                            <div className="flex items-center gap-3">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                                    <CheckIcon className="h-3.5 w-3.5" />
                                </span>
                                <span>
                                    Pantau setiap setoran secara real-time
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                                    <CheckIcon className="h-3.5 w-3.5" />
                                </span>
                                <span>
                                    Poin reward dari setiap penyaluran
                                    terverifikasi
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                                    <CheckIcon className="h-3.5 w-3.5" />
                                </span>
                                <span>Satu akun untuk semua peran Dauria</span>
                            </div>
                        </div>
                    </div>

                    <p className="relative text-[11px] text-white/45">
                        © {new Date().getFullYear()} Dauria — Logistik sirkular
                        tekstil berbasis digital.
                    </p>
                </aside>

                {/* ===================== Form Panel ===================== */}
                <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:h-screen lg:items-center lg:overflow-y-auto">
                    <div className="w-full max-w-md">
                        {/* Mobile brand */}
                        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-dauria-pine text-sm font-bold text-white">
                                D
                            </div>
                            <div>
                                <span className="text-base font-bold tracking-tight text-dauria-pine">
                                    Dauria
                                </span>
                                <span className="ml-2 rounded-md bg-dauria-cream px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-dauria-sage">
                                    Platform
                                </span>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)] sm:p-7">
                            <div>
                                <h2 className="text-xl font-bold text-dauria-pine">
                                    Masuk ke Akun Anda
                                </h2>
                            </div>

                            {statusMounted && (
                                <div
                                    className={`mt-4 flex items-start gap-3 overflow-hidden rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3 transition-all duration-500 ease-out ${
                                        statusVisible
                                            ? "max-h-40 opacity-100"
                                            : "max-h-0 opacity-0 py-0 border-transparent"
                                    }`}
                                >
                                    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                        <CheckIcon className="h-3 w-3" />
                                    </div>
                                    <p className="flex-1 text-sm font-medium leading-relaxed text-emerald-800">
                                        {status}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setStatusVisible(false)}
                                        className="text-emerald-700/70 transition hover:text-emerald-900"
                                        aria-label="Tutup notifikasi"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            )}

                            <form
                                onSubmit={submit}
                                className="mt-5 space-y-4"
                                noValidate
                            >
                                {/* Identifier */}
                                <div>
                                    <InputLabel
                                        htmlFor="identifier"
                                        value="Email atau Nomor Telepon"
                                        className="text-xs font-semibold uppercase tracking-wide text-dauria-sage"
                                    />
                                    <div className="relative mt-1.5">
                                        <span
                                            className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${
                                                identifierError
                                                    ? "text-rose-400"
                                                    : identifierValid
                                                      ? "text-emerald-500"
                                                      : "text-dauria-sage"
                                            }`}
                                        >
                                            <IdentifierIcon
                                                type={identifierType}
                                                className="h-4 w-4"
                                            />
                                        </span>
                                        <TextInput
                                            id="identifier"
                                            type="text"
                                            name="identifier"
                                            value={data.identifier}
                                            autoComplete="username"
                                            isFocused
                                            onChange={(e) =>
                                                handleIdentifierChange(
                                                    e.target.value,
                                                )
                                            }
                                            onBlur={() => {
                                                setTouched((prev) => ({
                                                    ...prev,
                                                    identifier: true,
                                                }));
                                                setLocalErrors((prev) => ({
                                                    ...prev,
                                                    identifier:
                                                        validateIdentifier(
                                                            data.identifier,
                                                        ),
                                                }));
                                            }}
                                            required
                                            className={`${inputBase} pr-10 ${
                                                identifierError
                                                    ? inputInvalid
                                                    : identifierValid
                                                      ? inputValid
                                                      : inputNeutral
                                            }`}
                                        />
                                        {identifierValid && (
                                            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-emerald-500">
                                                <CheckIcon className="h-4 w-4" />
                                            </span>
                                        )}
                                    </div>
                                    {identifierError && (
                                        <InputError
                                            message={identifierError}
                                            className="mt-1.5 flex items-center gap-1.5 text-xs"
                                        />
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <InputLabel
                                        htmlFor="password"
                                        value="Password"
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
                                            <svg
                                                className="h-4 w-4"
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
                                        </span>
                                        <TextInput
                                            id="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="password"
                                            value={data.password}
                                            autoComplete="current-password"
                                            onChange={(e) =>
                                                handlePasswordChange(
                                                    e.target.value,
                                                )
                                            }
                                            onBlur={() => {
                                                setTouched((prev) => ({
                                                    ...prev,
                                                    password: true,
                                                }));
                                                setLocalErrors((prev) => ({
                                                    ...prev,
                                                    password: validatePassword(
                                                        data.password,
                                                    ),
                                                }));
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
                                                <svg
                                                    className="h-4 w-4"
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
                                            ) : (
                                                <svg
                                                    className="h-4 w-4"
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
                                            )}
                                        </button>
                                    </div>
                                    {passwordError && (
                                        <InputError
                                            message={passwordError}
                                            className="mt-1.5 flex items-center gap-1.5 text-xs"
                                        />
                                    )}
                                    {canResetPassword && (
                                        <div className="mt-2 flex justify-end">
                                            <Link
                                                href={route("password.request")}
                                                className="text-[11px] font-semibold text-dauria-pine hover:underline"
                                            >
                                                Lupa password? Klik di sini
                                            </Link>
                                        </div>
                                    )}
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="group flex w-full items-center justify-center gap-2 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-dauria-pine/90 focus:outline-none focus:ring-2 focus:ring-dauria-pine/30 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {processing ? (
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
                                            Memproses…
                                        </>
                                    ) : (
                                        <>
                                            Masuk
                                            <svg
                                                className="h-4 w-4 transition group-hover:translate-x-0.5"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={2}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                                                />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Divider + CTA */}
                            <div className="mt-5 flex items-center gap-3">
                                <span className="h-px flex-1 bg-gray-100" />
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-dauria-sage">
                                    Baru di Dauria?
                                </span>
                                <span className="h-px flex-1 bg-gray-100" />
                            </div>

                            <Link
                                href={route("register")}
                                className="mt-3 flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-dauria-pine transition hover:border-dauria-pine/30 hover:bg-dauria-cream/60"
                            >
                                Gabung jadi Bagian Kami!
                            </Link>
                        </div>

                        <p className="mt-4 text-center text-[11px] text-dauria-sage">
                            Dengan masuk, Anda menyetujui ketentuan layanan
                            Dauria.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
