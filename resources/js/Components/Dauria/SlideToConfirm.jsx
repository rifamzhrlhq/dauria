import { useEffect, useRef, useState } from "react";

const HANDLE_SIZE = 48;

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

    const maxOffset = () => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return 0;
        return Math.max(0, rect.width - HANDLE_SIZE - 8);
    };

    const startDrag = (e) => {
        if (disabled || processing || completed) return;
        setDragging(true);
        handleRef.current?.setPointerCapture(e.pointerId);
    };

    const drag = (e) => {
        if (!dragging) return;
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return;
        const max = rect.width - HANDLE_SIZE - 8;
        const next = Math.max(0, Math.min(max, e.clientX - rect.left - HANDLE_SIZE / 2));
        setOffset(next);
    };

    const endDrag = (e) => {
        if (!dragging) return;
        handleRef.current?.releasePointerCapture?.(e.pointerId);
        setDragging(false);

        const max = maxOffset();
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
    }, [processing]);

    const progress = maxOffset() > 0 ? offset / maxOffset() : 0;

    return (
        <div
            ref={trackRef}
            className={`relative h-14 overflow-hidden rounded-2xl border transition ${
                disabled || processing
                    ? "border-gray-200 bg-gray-50"
                    : completed
                    ? "border-dauria-pine bg-dauria-pine"
                    : "border-dauria-pine/20 bg-dauria-pine/5"
            }`}
        >
            <div
                className={`absolute inset-y-0 left-0 ${
                    completed ? "bg-dauria-pine" : "bg-dauria-pine/10"
                }`}
                style={{
                    width: `${offset + HANDLE_SIZE}px`,
                    transition: dragging ? "none" : "width 0.2s ease-out",
                }}
            />

            <div className="absolute inset-0 flex items-center justify-center px-14">
                <div
                    className={`text-center text-sm ${
                        completed ? "text-white" : disabled ? "text-gray-400" : "text-dauria-pine"
                    }`}
                >
                    {processing ? (
                        <span className="font-semibold">Memproses…</span>
                    ) : completed ? (
                        <span className="font-bold">Selesai ✓</span>
                    ) : (
                        label
                    )}
                </div>
            </div>

            <button
                ref={handleRef}
                type="button"
                onPointerDown={startDrag}
                onPointerMove={drag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                disabled={disabled || processing || completed}
                style={{
                    left: `${offset + 4}px`,
                    transition: dragging ? "none" : "left 0.2s ease-out",
                    touchAction: "none",
                }}
                className={`absolute inset-y-1 z-10 flex w-12 items-center justify-center rounded-xl shadow-sm ${
                    disabled || processing
                        ? "cursor-not-allowed bg-gray-200 text-gray-400"
                        : completed
                        ? "cursor-default bg-white text-dauria-pine"
                        : "cursor-grab bg-dauria-pine text-white hover:bg-dauria-pine/90 active:cursor-grabbing"
                }`}
                aria-label="Geser untuk melanjutkan"
            >
                {completed ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                )}
            </button>
        </div>
    );
}