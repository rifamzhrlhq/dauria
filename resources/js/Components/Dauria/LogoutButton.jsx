import { useState } from "react";
import { router } from "@inertiajs/react";
import ConfirmModal from "@/Components/Dauria/ConfirmModal";

function LogoutIcon({ className = "h-4 w-4" }) {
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
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
        </svg>
    );
}

export default function LogoutButton({ variant = "sidebar", className = "" }) {
    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const confirmLogout = () => {
        router.post(
            route("logout"),
            {},
            {
                onStart: () => setLoggingOut(true),
                onFinish: () => {
                    setLoggingOut(false);
                    setOpen(false);
                },
            },
        );
    };

    return (
        <>
            {variant === "icon" ? (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    title="Keluar"
                    aria-label="Keluar"
                    className={`rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 ${className}`}
                >
                    <LogoutIcon />
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className={`flex w-full items-center justify-between rounded-2xl border border-gray-100 bg-white px-4 py-3 text-left transition hover:border-rose-200 hover:bg-rose-50 ${className}`}
                >
                    <div>
                        <div className="text-[11px] font-medium text-dauria-sage">
                            Sesi Akun
                        </div>
                        <div className="mt-0.5 text-xs font-bold text-rose-600">
                            Keluar
                        </div>
                    </div>
                    <LogoutIcon className="h-4 w-4 text-rose-500" />
                </button>
            )}

            <ConfirmModal
                open={open}
                title="Keluar dari akun?"
                description="Sesi Anda akan diakhiri dan Anda perlu masuk lagi untuk mengakses Dauria."
                confirmLabel="Ya, keluar"
                cancelLabel="Batal"
                loading={loggingOut}
                icon={<LogoutIcon className="h-5 w-5" />}
                onConfirm={confirmLogout}
                onCancel={() => setOpen(false)}
            />
        </>
    );
}