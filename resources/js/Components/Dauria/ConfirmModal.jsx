import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function ConfirmModal({
    open,
    title,
    description,
    confirmLabel = "Ya",
    cancelLabel = "Batal",
    loading = false,
    icon = null,
    onConfirm,
    onCancel,
}) {
    const [visible, setVisible] = useState(false);
    const cancelRef = useRef(onCancel);
    cancelRef.current = onCancel;

    // animasi masuk + kunci scroll halaman
    useEffect(() => {
        if (!open) {
            setVisible(false);
            return;
        }
        const raf = requestAnimationFrame(() => setVisible(true));
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            cancelAnimationFrame(raf);
            document.body.style.overflow = prevOverflow;
        };
    }, [open]);

    // tutup dengan Esc
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !loading) cancelRef.current?.();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, loading]);

    if (!open) return null;

    return createPortal(
        <div
            className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm transition-opacity duration-200 ${
                visible ? "opacity-100" : "opacity-0"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !loading) onCancel?.();
            }}
        >
            <div
                className={`w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl transition-all duration-200 ${
                    visible
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-2 scale-95 opacity-0"
                }`}
            >
                {icon && (
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                        {icon}
                    </div>
                )}
                <h3
                    id="confirm-modal-title"
                    className="text-base font-bold text-dauria-pine"
                >
                    {title}
                </h3>
                {description && (
                    <p className="mt-1 text-sm leading-relaxed text-dauria-sage">
                        {description}
                    </p>
                )}
                <div className="mt-5 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {loading ? "Memproses…" : confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}