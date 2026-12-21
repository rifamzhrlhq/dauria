import { useEffect, useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import StatusAlert from "@/Components/Dauria/StatusAlert";
import OtpInput from "@/Components/Dauria/OtpInput";

function validateCode(value) {
    if (!value) return "Kode OTP wajib diisi.";
    if (!/^\d{6}$/.test(value)) return "Kode OTP harus 6 digit angka.";
    return null;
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

export default function VerifyRegistration({
    maskedEmail,
    status,
    resendAvailableIn = 0,
}) {
    const codeForm = useForm({ code: "" });
    const resendForm = useForm({});

    const [touched, setTouched] = useState(false);
    const [localError, setLocalError] = useState(null);
    const [alertTick, setAlertTick] = useState(0);
    const [cooldown, setCooldown] = useState(resendAvailableIn);
    const [showCancelModal, setShowCancelModal] = useState(false);

    // sinkron dengan hitungan server tiap kali halaman dimuat ulang
    useEffect(() => {
        setCooldown(resendAvailableIn);
    }, [resendAvailableIn]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const t = setTimeout(() => setCooldown((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    const codeError = touched
        ? localError || codeForm.errors.code
        : codeForm.errors.code;
    const codeValid =
        touched &&
        !localError &&
        !codeForm.errors.code &&
        /^\d{6}$/.test(codeForm.data.code);

    const handleChange = (value) => {
        codeForm.setData("code", value);
        if (codeForm.errors.code) codeForm.clearErrors("code");
        if (touched) setLocalError(validateCode(value));
    };

    const handleVerify = (e) => {
        e.preventDefault();
        const err = validateCode(codeForm.data.code);
        setTouched(true);
        setLocalError(err);
        if (err) return;
        codeForm.post(route("register.verify.submit"), {
            preserveScroll: true,
        });
    };

    const handleResend = () => {
        if (cooldown > 0 || resendForm.processing) return;
        resendForm.post(route("register.verify.resend"), {
            preserveScroll: true,
            onFinish: () => setAlertTick((t) => t + 1),
        });
    };

    const handleCancel = () => {
        setShowCancelModal(false);
        router.post(route("register.verify.cancel"));
    };

    return (
        <div className="relative h-dvh overflow-hidden bg-dauria-pine">
            <Head title="Verifikasi Akun - Dauria" />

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
                            Verifikasi
                        </span>
                    </div>

                    <div className="max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-2xl border border-white/10 bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:p-6">
                        <h2 className="text-xl font-bold text-dauria-pine">
                            Verifikasi Email Anda
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                            Kode OTP dikirim ke{" "}
                            <span className="break-all font-semibold text-dauria-pine">
                                {maskedEmail}
                            </span>
                            . Masukkan 6 digit kode untuk mengaktifkan akun.
                        </p>

                        <StatusAlert message={status} trigger={alertTick} />
                        <StatusAlert
                            message={resendForm.errors.resend}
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
                                    value="Kode OTP"
                                    className="text-xs font-semibold uppercase tracking-wide text-dauria-sage"
                                />
                                <div className="mt-1.5">
                                    <OtpInput
                                        value={codeForm.data.code}
                                        onChange={handleChange}
                                        hasError={Boolean(codeError)}
                                        isValid={codeValid}
                                    />
                                </div>
                                {codeError ? (
                                    <InputError
                                        message={codeError}
                                        className="mt-1.5 text-xs"
                                    />
                                ) : (
                                    <p className="mt-1.5 text-[11px] text-dauria-sage">
                                        Kode berlaku 10 menit.
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={codeForm.processing}
                                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-dauria-pine/90 focus:outline-none focus:ring-2 focus:ring-dauria-pine/30 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {codeForm.processing
                                    ? "Memverifikasi…"
                                    : "Verifikasi & Aktifkan Akun"}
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
                                    cooldown > 0 ||
                                    resendForm.processing ||
                                    codeForm.processing
                                }
                                className="font-semibold text-dauria-pine hover:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60"
                            >
                                {resendForm.processing
                                    ? "Mengirim ulang…"
                                    : cooldown > 0
                                      ? `Kirim ulang (${cooldown}d)`
                                      : "Kirim ulang kode"}
                            </button>
                        </div>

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
                            Batalkan verifikasi?
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                            Anda akan kembali ke halaman pendaftaran. Untuk
                            mengaktifkan akun, daftar ulang dengan email yang
                            sama dan Anda akan mendapat kode baru.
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
                                onClick={handleCancel}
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
