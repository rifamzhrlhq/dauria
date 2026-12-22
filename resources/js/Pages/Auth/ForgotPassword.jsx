import { useState } from "react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Head, Link, useForm } from "@inertiajs/react";

function validateEmail(value) {
    if (!value || !value.trim()) return "Email wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return "Format email tidak valid.";
    return null;
}

function CheckIcon({ className = "h-4 w-4" }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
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

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const [touched, setTouched] = useState({ email: false });
    const [localErrors, setLocalErrors] = useState({ email: null });

    const emailError = touched.email ? localErrors.email || errors.email : errors.email;
    const emailValid =
        touched.email && !localErrors.email && !errors.email && data.email.trim() !== "";

    const inputBase =
        "block w-full rounded-xl border bg-white px-10 py-2.5 text-sm text-gray-800 shadow-sm transition focus:outline-none focus:ring-2";
    const inputNeutral = "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20";
    const inputInvalid = "border-rose-300 focus:border-rose-400 focus:ring-rose-200";
    const inputValid = "border-emerald-200 focus:border-emerald-300 focus:ring-emerald-100";

    const handleEmailChange = (value) => {
        setData("email", value);
        if (touched.email) {
            setLocalErrors((prev) => ({ ...prev, email: validateEmail(value) }));
        }
    };

    const submit = (e) => {
        e.preventDefault();

        const err = validateEmail(data.email);
        setTouched({ email: true });
        setLocalErrors({ email: err });

        if (err) return;

        post(route("password.otp.send"));
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dauria-pine px-4 py-10">
            <Head title="Lupa Password - Dauria" />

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

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-6 flex items-center justify-center gap-2.5">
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

                <div className="rounded-2xl border border-white/10 bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-8">
                    <h2 className="text-xl font-bold text-dauria-pine">Lupa Password</h2>
                    <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                        Masukkan email terdaftar Anda. Kami akan mengirim kode OTP 6 digit
                        ke email tersebut.
                    </p>

                    {status && (
                        <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3">
                            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                <CheckIcon className="h-3 w-3" />
                            </div>
                            <p className="text-sm font-medium leading-relaxed text-emerald-800">
                                {status}
                            </p>
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
                        <div>
                            <InputLabel
                                htmlFor="email"
                                value="Email Terdaftar"
                                className="text-xs font-semibold uppercase tracking-wide text-dauria-sage"
                            />
                            <div className="relative mt-1.5">
                                <span
                                    className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 ${
                                        emailError
                                            ? "text-rose-400"
                                            : emailValid
                                            ? "text-emerald-500"
                                            : "text-dauria-sage"
                                    }`}
                                >
                                    <MailIcon className="h-4 w-4" />
                                </span>
                                <TextInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    autoComplete="email"
                                    isFocused
                                    onChange={(e) => handleEmailChange(e.target.value)}
                                    onBlur={() => {
                                        setTouched((prev) => ({ ...prev, email: true }));
                                        setLocalErrors((prev) => ({
                                            ...prev,
                                            email: validateEmail(data.email),
                                        }));
                                    }}
                                    required
                                    className={`${inputBase} pr-10 ${
                                        emailError
                                            ? inputInvalid
                                            : emailValid
                                            ? inputValid
                                            : inputNeutral
                                    }`}
                                />
                                {emailValid && (
                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-emerald-500">
                                        <CheckIcon className="h-4 w-4" />
                                    </span>
                                )}
                            </div>
                            {emailError && (
                                <InputError message={emailError} className="mt-1.5 text-xs" />
                            )}
                        </div>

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
                                    Mengirim…
                                </>
                            ) : (
                                "Kirim Kode OTP"
                            )}
                        </button>
                    </form>

                    <div className="mt-5 text-center text-xs text-dauria-sage">
                        Ingat password?{" "}
                        <Link
                            href={route("login")}
                            className="font-semibold text-dauria-pine hover:underline"
                        >
                            Masuk di sini
                        </Link>
                    </div>
                </div>

                <p className="mt-4 text-center text-[11px] text-white/60">
                    © {new Date().getFullYear()} Dauria — Logistik sirkular tekstil berbasis digital.
                </p>
            </div>
        </div>
    );
}