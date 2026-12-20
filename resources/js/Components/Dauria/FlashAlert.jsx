import { useEffect, useRef, useState } from "react";
import { usePage } from "@inertiajs/react";

const DISPLAY_MS = 5000;
const TRANSITION_MS = 300;

export default function FlashAlert() {
    const { flash } = usePage().props;

    const [mounted, setMounted] = useState(false);
    const [shown, setShown] = useState(false);
    const [current, setCurrent] = useState({ type: null, message: null });

    const hideTimer = useRef(null);
    const unmountTimer = useRef(null);
    const rafTimer = useRef(null);

    const clearTimers = () => {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        if (unmountTimer.current) clearTimeout(unmountTimer.current);
        if (rafTimer.current) clearTimeout(rafTimer.current);
    };

    useEffect(() => {
        const success = flash?.success;
        const error = flash?.error;

        if (!success && !error) return;

        clearTimers();

        setCurrent({
            type: success ? "success" : "error",
            message: success || error,
        });
        setMounted(true);
        setShown(false);

        // satu frame agar transisi opacity sempat dimulai dari 0
        rafTimer.current = setTimeout(() => setShown(true), 20);

        hideTimer.current = setTimeout(() => {
            setShown(false);
            unmountTimer.current = setTimeout(() => setMounted(false), TRANSITION_MS);
        }, DISPLAY_MS);

        return clearTimers;
    }, [flash?.success, flash?.error]);

    useEffect(() => () => clearTimers(), []);

    if (!mounted) return null;

    const isSuccess = current.type === "success";

    const dismiss = () => {
        clearTimers();
        setShown(false);
        unmountTimer.current = setTimeout(() => setMounted(false), TRANSITION_MS);
    };

    return (
        <div
            className={`mb-6 overflow-hidden transition-all duration-300 ease-out ${
                shown
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0"
            }`}
        >
            <div
                className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm shadow-sm ${
                    isSuccess
                        ? "border-dauria-pine/20 bg-white text-dauria-pine"
                        : "border-dauria-rose/40 bg-dauria-blush/30 text-[#7A4949]"
                }`}
            >
                <div className="flex items-center gap-3">
                    <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                            isSuccess ? "bg-dauria-pine" : "bg-dauria-rose"
                        }`}
                    >
                        {isSuccess ? "✓" : "!"}
                    </span>
                    <p className="font-medium">{current.message}</p>
                </div>

                <button
                    type="button"
                    onClick={dismiss}
                    className="ml-4 text-xs font-semibold text-dauria-sage transition hover:text-dauria-pine"
                >
                    Tutup
                </button>
            </div>
        </div>
    );
}