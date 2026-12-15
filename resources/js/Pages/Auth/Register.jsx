import { useMemo, useState } from "react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Head, Link, useForm } from "@inertiajs/react";

/* ---------------- Validators ---------------- */

function validateName(value) {
    if (!value || !value.trim()) return "Nama wajib diisi.";
    const trimmed = value.trim();
    if (trimmed.length < 2) return "Nama minimal 2 karakter.";
    if (!/^[A-Za-z\s]+$/.test(trimmed)) {
        return "Nama hanya boleh berisi huruf dan spasi, tanpa angka atau simbol.";
    }
    return null;
}

function validateEmail(value) {
    if (!value || !value.trim()) return "Email wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return "Format email tidak valid.";
    return null;
}

function validatePhone(value) {
    if (!value || !value.trim()) return "Nomor telepon wajib diisi.";
    const trimmed = value.trim();
    if (!/^[0-9]+$/.test(trimmed)) {
        return "Nomor telepon hanya boleh berisi angka, tanpa spasi atau simbol.";
    }
    if (!/^08[0-9]{8,11}$/.test(trimmed)) {
        return "Gunakan nomor seluler Indonesia yang valid (diawali 08).";
    }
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

/* ---------------- Icons ---------------- */

function CheckIcon({ className = "h-4 w-4" }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
    );
}

function UserIcon({ className }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    );
}

function MailIcon({ className }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    );
}

function PhoneIcon({ className }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
    );
}

function LockIcon({ className }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    );
}

function EyeIcon({ className }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    );
}

function EyeOffIcon({ className }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </svg>
    );
}

/* ---------------- Strength Meter (3 bar: Lemah / Sedang / Kuat) ---------------- */

function StrengthMeter({ password }) {
    const { score, label, barColor, textColor } = useMemo(() => {
        if (!password) return { score: 0, label: "", barColor: "", textColor: "" };

        const lengthOk = password.length >= 8;
        const hasLetter = /[A-Za-z]/.test(password);
        const hasNumber = /\d/.test(password);
        const hasSymbol = /[^A-Za-z0-9]/.test(password);
        const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);

        let s = 1;
        if (lengthOk) {
            s = 1;
            if ((hasLetter && hasNumber) || hasMixedCase) s = 2;
            if (hasLetter && hasNumber && (hasSymbol || hasMixedCase || password.length >= 12)) {
                s = 3;
            }
        }

        const map = {
            1: { label: "Lemah", barColor: "bg-rose-400", textColor: "text-rose-500" },
            2: { label: "Sedang", barColor: "bg-amber-400", textColor: "text-amber-600" },
            3: { label: "Kuat", barColor: "bg-emerald-500", textColor: "text-emerald-600" },
        };

        return { score: s, ...map[s] };
    }, [password]);

    if (!password) return null;

    return (
        <div className="mt-1.5">
            <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                            i < score ? barColor : "bg-gray-200"
                        }`}
                    />
                ))}
            </div>
            <div className="mt-1 flex items-center justify-between">
                <span className={`text-[11px] font-semibold ${textColor}`}>{label}</span>
                <span
                    className={`text-[11px] ${
                        password.length >= 8 ? "text-emerald-600" : "text-dauria-sage"
                    }`}
                >
                    {password.length >= 8 ? "Minimal 8 karakter terpenuhi" : "Minimal 8 karakter"}
                </span>
            </div>
        </div>
    );
}

/* ---------------- Page ---------------- */

const STEPS = [
    { no: "01", title: "Daftar gratis", desc: "Buat akun konsumen dalam satu menit." },
    { no: "02", title: "Setor tekstil", desc: "Jadwalkan penjemputan atau antar ke hub terdekat." },
    { no: "03", title: "Kumpulkan poin", desc: "Tukarkan poin dengan voucher mitra pilihan." },
];

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        password_confirmation: "",
    });

    const [touched, setTouched] = useState({
        name: false,
        email: false,
        phone: false,
        password: false,
        password_confirmation: false,
    });
    const [localErrors, setLocalErrors] = useState({
        name: null,
        email: null,
        phone: null,
        password: null,
        password_confirmation: null,
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const getError = (key) => (touched[key] ? localErrors[key] || errors[key] : errors[key]);
    const isValid = (key) =>
        touched[key] &&
        !localErrors[key] &&
        !errors[key] &&
        String(data[key] ?? "").trim() !== "";

    const inputBase =
        "block w-full rounded-xl border bg-white px-10 py-2.5 text-sm text-gray-800 shadow-sm transition focus:outline-none focus:ring-2";
    const inputNeutral = "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20";
    const inputInvalid = "border-rose-300 focus:border-rose-400 focus:ring-rose-200";
    const inputValid = "border-emerald-200 focus:border-emerald-300 focus:ring-emerald-100";

    const iconColor = (key) =>
        getError(key)
            ? "text-rose-400"
            : isValid(key)
            ? "text-emerald-500"
            : "text-dauria-sage";

    const stateClass = (key) =>
        getError(key) ? inputInvalid : isValid(key) ? inputValid : inputNeutral;

    const markTouched = (key) => setTouched((prev) => ({ ...prev, [key]: true }));

    const handleName = (value) => {
        setData("name", value);
        if (touched.name) setLocalErrors((p) => ({ ...p, name: validateName(value) }));
    };

    const handleEmail = (value) => {
        setData("email", value);
        if (touched.email) setLocalErrors((p) => ({ ...p, email: validateEmail(value) }));
    };

    const handlePhone = (value) => {
        setData("phone", value);
        if (touched.phone) setLocalErrors((p) => ({ ...p, phone: validatePhone(value) }));
    };

    const handlePassword = (value) => {
        setData("password", value);
        setLocalErrors((prev) => {
            const next = { ...prev };
            if (touched.password) next.password = validatePassword(value);
            if (touched.password_confirmation) {
                next.password_confirmation = validatePasswordConfirmation(
                    value,
                    data.password_confirmation
                );
            }
            return next;
        });
    };

    const handleConfirm = (value) => {
        setData("password_confirmation", value);
        if (touched.password_confirmation) {
            setLocalErrors((p) => ({
                ...p,
                password_confirmation: validatePasswordConfirmation(data.password, value),
            }));
        }
    };

    const submit = (e) => {
        e.preventDefault();

        const errs = {
            name: validateName(data.name),
            email: validateEmail(data.email),
            phone: validatePhone(data.phone),
            password: validatePassword(data.password),
            password_confirmation: validatePasswordConfirmation(
                data.password,
                data.password_confirmation
            ),
        };

        setTouched({
            name: true,
            email: true,
            phone: true,
            password: true,
            password_confirmation: true,
        });
        setLocalErrors(errs);

        if (Object.values(errs).some(Boolean)) return;

        post(route("register"), {
            onFinish: () => reset("password", "password_confirmation"),
        });
    };

    return (
        <div className="min-h-screen bg-dauria-pine lg:h-screen lg:overflow-hidden">
            <Head title="Daftar - Dauria" />

            <div className="grid min-h-screen lg:h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
                {/* ===================== Form Panel (Kiri, Berwarna) ===================== */}
                <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dauria-pine px-4 py-6 sm:px-8 lg:h-screen lg:overflow-hidden">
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

                    <div className="relative z-10 my-auto w-full max-w-xl">
                        {/* Mobile brand */}
                        <div className="mb-5 flex items-center gap-2.5 lg:hidden">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-sm font-bold text-white backdrop-blur-sm">
                                D
                            </div>
                            <div>
                                <span className="text-base font-bold tracking-tight text-white">
                                    Dauria
                                </span>
                                <span className="ml-2 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                                    Konsumen
                                </span>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-6">
                            <div>
                                <h2 className="text-lg font-bold text-dauria-pine">
                                    Buat Akun Anda
                                </h2>
                            </div>

                            <form onSubmit={submit} className="mt-4 space-y-3.5" noValidate>
                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    {/* Nama */}
                                    <div className="min-w-0 sm:col-span-2">
                                        <InputLabel
                                            htmlFor="name"
                                            value="Nama Lengkap"
                                            className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${iconColor(
                                                    "name"
                                                )}`}
                                            >
                                                <UserIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="name"
                                                name="name"
                                                value={data.name}
                                                autoComplete="name"
                                                isFocused
                                                onChange={(e) => handleName(e.target.value)}
                                                onBlur={() => {
                                                    markTouched("name");
                                                    setLocalErrors((p) => ({
                                                        ...p,
                                                        name: validateName(data.name),
                                                    }));
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${stateClass("name")}`}
                                            />
                                            {isValid("name") && (
                                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-emerald-500">
                                                    <CheckIcon className="h-4 w-4" />
                                                </span>
                                            )}
                                        </div>
                                        {getError("name") ? (
                                            <InputError
                                                message={getError("name")}
                                                className="mt-1 text-xs"
                                            />
                                        ) : (
                                            <p className="mt-1 text-[11px] text-dauria-sage">
                                                Hanya huruf dan spasi, tanpa angka atau simbol.
                                            </p>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div className="min-w-0">
                                        <InputLabel
                                            htmlFor="email"
                                            value="Email"
                                            className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${iconColor(
                                                    "email"
                                                )}`}
                                            >
                                                <MailIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                autoComplete="email"
                                                onChange={(e) => handleEmail(e.target.value)}
                                                onBlur={() => {
                                                    markTouched("email");
                                                    setLocalErrors((p) => ({
                                                        ...p,
                                                        email: validateEmail(data.email),
                                                    }));
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${stateClass("email")}`}
                                            />
                                            {isValid("email") && (
                                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-emerald-500">
                                                    <CheckIcon className="h-4 w-4" />
                                                </span>
                                            )}
                                        </div>
                                        {getError("email") ? (
                                            <InputError
                                                message={getError("email")}
                                                className="mt-1 text-xs"
                                            />
                                        ) : (
                                            <p className="mt-1 text-[11px] text-dauria-sage">
                                                Gunakan email aktif, contoh nama@domain.com.
                                            </p>
                                        )}
                                    </div>

                                    {/* Phone */}
                                    <div className="min-w-0">
                                        <InputLabel
                                            htmlFor="phone"
                                            value="Nomor Telepon"
                                            className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${iconColor(
                                                    "phone"
                                                )}`}
                                            >
                                                <PhoneIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="phone"
                                                type="tel"
                                                inputMode="numeric"
                                                name="phone"
                                                value={data.phone}
                                                autoComplete="tel"
                                                onChange={(e) => handlePhone(e.target.value)}
                                                onBlur={() => {
                                                    markTouched("phone");
                                                    setLocalErrors((p) => ({
                                                        ...p,
                                                        phone: validatePhone(data.phone),
                                                    }));
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${stateClass("phone")}`}
                                            />
                                            {isValid("phone") && (
                                                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-emerald-500">
                                                    <CheckIcon className="h-4 w-4" />
                                                </span>
                                            )}
                                        </div>
                                        {getError("phone") ? (
                                            <InputError
                                                message={getError("phone")}
                                                className="mt-1 text-xs"
                                            />
                                        ) : (
                                            <p className="mt-1 text-[11px] text-dauria-sage">
                                                Hanya angka, diawali 08. Contoh 0812xxxxxxxx.
                                            </p>
                                        )}
                                    </div>

                                    {/* Password */}
                                    <div className="min-w-0">
                                        <InputLabel
                                            htmlFor="password"
                                            value="Password"
                                            className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${iconColor(
                                                    "password"
                                                )}`}
                                            >
                                                <LockIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                value={data.password}
                                                autoComplete="new-password"
                                                onChange={(e) => handlePassword(e.target.value)}
                                                onBlur={() => {
                                                    markTouched("password");
                                                    setLocalErrors((p) => ({
                                                        ...p,
                                                        password: validatePassword(data.password),
                                                    }));
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${stateClass(
                                                    "password"
                                                )}`}
                                            />
                                            <button
                                                type="button"
                                                tabIndex={-1}
                                                onClick={() => setShowPassword((v) => !v)}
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
                                        <StrengthMeter password={data.password} />
                                        {getError("password") && (
                                            <InputError
                                                message={getError("password")}
                                                className="mt-1 text-xs"
                                            />
                                        )}
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="min-w-0">
                                        <InputLabel
                                            htmlFor="password_confirmation"
                                            value="Konfirmasi Password"
                                            className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage"
                                        />
                                        <div className="relative mt-1.5">
                                            <span
                                                className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${iconColor(
                                                    "password_confirmation"
                                                )}`}
                                            >
                                                <LockIcon className="h-4 w-4" />
                                            </span>
                                            <TextInput
                                                id="password_confirmation"
                                                type={showConfirm ? "text" : "password"}
                                                name="password_confirmation"
                                                value={data.password_confirmation}
                                                autoComplete="new-password"
                                                onChange={(e) => handleConfirm(e.target.value)}
                                                onBlur={() => {
                                                    markTouched("password_confirmation");
                                                    setLocalErrors((p) => ({
                                                        ...p,
                                                        password_confirmation:
                                                            validatePasswordConfirmation(
                                                                data.password,
                                                                data.password_confirmation
                                                            ),
                                                    }));
                                                }}
                                                required
                                                className={`${inputBase} pr-10 ${stateClass(
                                                    "password_confirmation"
                                                )}`}
                                            />
                                            <button
                                                type="button"
                                                tabIndex={-1}
                                                onClick={() => setShowConfirm((v) => !v)}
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
                                        {getError("password_confirmation") ? (
                                            <InputError
                                                message={getError("password_confirmation")}
                                                className="mt-1 text-xs"
                                            />
                                        ) : (
                                            <p className="mt-1 text-[11px] text-dauria-sage">
                                                Ketik ulang password yang sama.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Sudah punya akun? — di antara konfirmasi password & tombol */}
                                <div className="flex justify-end pt-0.5">
                                    <p className="text-xs text-dauria-sage">
                                        Sudah punya akun?{" "}
                                        <Link
                                            href={route("login")}
                                            className="font-semibold text-dauria-pine hover:underline"
                                        >
                                            Masuk di sini
                                        </Link>
                                    </p>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="group flex w-full items-center justify-center gap-2 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-dauria-pine/90 focus:outline-none focus:ring-2 focus:ring-dauria-pine/30 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {processing ? (
                                        <>
                                            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                                                <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                            </svg>
                                            Memproses…
                                        </>
                                    ) : (
                                        <>
                                            Mulai Salur Tekstil
                                            <svg className="h-4 w-4 transition group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        <p className="mt-4 text-center text-[11px] text-white/60">
                            Dengan mendaftar, Anda menyetujui ketentuan layanan Dauria.
                        </p>
                    </div>
                </section>

                {/* ===================== Brand Panel (Kanan, Terang) ===================== */}
                <aside className="relative hidden overflow-hidden border-l border-dauria-pine/10 bg-white p-10 lg:flex lg:h-screen lg:flex-col lg:justify-between">
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.05]"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle, #2c4937 1px, transparent 1px)",
                            backgroundSize: "26px 26px",
                        }}
                    />
                    <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-dauria-sage/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-dauria-blush/40 blur-3xl" />

                    <div className="relative">
                        <span className="inline-flex items-center gap-2 rounded-full border border-dauria-pine/15 bg-dauria-cream/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-dauria-pine">
                            <span className="h-1.5 w-1.5 rounded-full bg-dauria-pine" />
                            Dauria
                        </span>

                        <h1 className="mt-8 max-w-sm text-3xl font-bold leading-tight text-dauria-pine">
                            Mulai perjalanan sirkularmu hari ini.
                        </h1>
                        <p className="mt-3 max-w-sm text-sm leading-relaxed text-dauria-sage">
                            Satu akun untuk menyetor tekstil bekas, memantau penyaluran, dan
                            menukarkan poin dengan voucher mitra pilihan.
                        </p>

                        <div className="mt-8 space-y-4">
                            {STEPS.map((step) => (
                                <div key={step.no} className="flex items-start gap-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-dauria-pine text-[11px] font-bold text-white">
                                        {step.no}
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-dauria-pine">
                                            {step.title}
                                        </p>
                                        <p className="mt-0.5 text-xs leading-relaxed text-dauria-sage">
                                            {step.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="relative text-[11px] text-dauria-sage">
                        © {new Date().getFullYear()} Dauria — Logistik sirkular tekstil berbasis digital.
                    </p>
                </aside>
            </div>
        </div>
    );
}