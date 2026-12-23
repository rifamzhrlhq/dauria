import { useEffect, useRef, useState } from "react";

const HANDLE = 52;
const PADDING = 6;

export default function SlideToConfirm({
    label,
    onConfirm,
    disabled = false,
    processing = false,
}) {
    const trackRef = useRef(null);
    const handleRef = useRef(null);
    const [offset, setOffset] = useState(0);
    const [dragging, setDragging] = useState(false);
    const [completed, setCompleted] = useState(false);

    const getMax = () => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return 0;
        return Math.max(0, rect.width - HANDLE - PADDING * 2);
    };

    const start = (e) => {
        if (disabled || processing || completed) return;
        setDragging(true);
        handleRef.current?.setPointerCapture(e.pointerId);
    };

    const move = (e) => {
        if (!dragging) return;
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return;
        const max = rect.width - HANDLE - PADDING * 2;
        const next = Math.max(0, Math.min(max, e.clientX - rect.left - HANDLE / 2 - PADDING));
        setOffset(next);
    };

    const end = (e) => {
        if (!dragging) return;
        handleRef.current?.releasePointerCapture?.(e.pointerId);
        setDragging(false);

        const max = getMax();
        if (offset >= max * 0.85) {
            setCompleted(true);
            setOffset(max);
            onConfirm?.();
        } else {
            setOffset(0);
        }
    };

    useEffect(() => {
        if (completed && !processing) {
            const t = setTimeout(() => {
                setCompleted(false);
                setOffset(0);
            }, 800);
            return () => clearTimeout(t);
        }
    }, [processing, completed]);

    return (
        <div
            ref={trackRef}
            className={`relative h-16 select-none overflow-hidden rounded-2xl border transition-colors ${
                disabled || processing
                    ? "border-gray-200 bg-gray-50"
                    : completed
                    ? "border-dauria-pine bg-dauria-pine"
                    : "border-dauria-pine/20 bg-gradient-to-r from-dauria-pine/5 via-dauria-cream/60 to-dauria-pine/5"
            }`}
        >
            {/* Progress fill */}
            <div
                className={`absolute inset-y-0 left-0 ${
                    completed ? "bg-dauria-pine" : "bg-dauria-pine/15"
                }`}
                style={{
                    width: `${offset + HANDLE + PADDING}px`,
                    transition: dragging ? "none" : "width 0.25s ease-out",
                }}
            />

            {/* Label tengah */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-6 pr-14">
                <div
                    className={`text-center leading-tight ${
                        completed
                            ? "text-white"
                            : disabled || processing
                            ? "text-gray-400"
                            : "text-dauria-pine"
                    }`}
                >
                    {processing ? (
                        <span className="text-sm font-semibold">Memproses…</span>
                    ) : completed ? (
                        <span className="text-sm font-bold">Selesai ✓</span>
                    ) : (
                        label
                    )}
                </div>
            </div>

            {/* Handle */}
            <button
                ref={handleRef}
                type="button"
                onPointerDown={start}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
                disabled={disabled || processing || completed}
                style={{
                    left: `${offset + PADDING}px`,
                    width: `${HANDLE}px`,
                    transition: dragging ? "none" : "left 0.25s ease-out",
                    touchAction: "none",
                }}
                className={`absolute inset-y-[6px] z-10 flex items-center justify-center rounded-xl transition ${
                    disabled || processing
                        ? "cursor-not-allowed bg-gray-200 text-gray-400"
                        : completed
                        ? "cursor-default bg-white text-dauria-pine shadow-md"
                        : "cursor-grab bg-dauria-pine text-white shadow-[0_6px_16px_rgba(44,73,55,0.35)] hover:bg-dauria-pine/90 active:cursor-grabbing"
                }`}
                aria-label="Geser untuk melanjutkan"
            >
                {completed ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <span className="flex items-center gap-0.5">
                        {/* <svg className="h-4 w-4 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg> */}
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </span>
                )}
            </button>
        </div>
    );
}