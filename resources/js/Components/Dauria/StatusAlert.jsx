import { useEffect, useState } from "react";

const VARIANTS = {
    success: {
        box: "border-emerald-200/70 bg-emerald-50/70",
        dot: "bg-emerald-500",
        text: "text-emerald-800",
        close: "text-emerald-700/70 hover:text-emerald-900",
        icon: "M5 13l4 4L19 7",
    },
    error: {
        box: "border-rose-200 bg-rose-50",
        dot: "bg-rose-500",
        text: "text-rose-700",
        close: "text-rose-600/70 hover:text-rose-800",
        icon: "M6 18L18 6M6 6l12 12",
    },
};

export default function StatusAlert({
    message,
    variant = "success",
    duration = 4000,
    trigger = 0,
    className = "",
}) {
    const [mounted, setMounted] = useState(Boolean(message));
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!message) {
            setMounted(false);
            setVisible(false);
            return;
        }
        setMounted(true);
        const show = setTimeout(() => setVisible(true), 20);
        const hide = setTimeout(() => setVisible(false), duration);
        const unmount = setTimeout(() => setMounted(false), duration + 500);
        return () => {
            clearTimeout(show);
            clearTimeout(hide);
            clearTimeout(unmount);
        };
    }, [message, trigger, duration]);

    if (!mounted) return null;
    const v = VARIANTS[variant] ?? VARIANTS.success;

    return (
        <div
            role={variant === "error" ? "alert" : "status"}
            className={`overflow-hidden transition-all duration-500 ease-out ${
                visible ? "mt-4 max-h-40 opacity-100" : "mt-0 max-h-0 opacity-0"
            } ${className}`}
        >
            <div className={`flex items-start gap-3 rounded-xl border p-3 ${v.box}`}>
                <div className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${v.dot}`}>
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d={v.icon} />
                    </svg>
                </div>
                <p className={`flex-1 text-sm font-medium leading-relaxed ${v.text}`}>{message}</p>
                <button
                    type="button"
                    onClick={() => setVisible(false)}
                    className={`transition ${v.close}`}
                    aria-label="Tutup notifikasi"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
}