import { useCallback, useEffect, useRef, useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import axios from "axios";
import KurirLayout from "@/Layouts/KurirLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";
import LeafletMap from "@/Components/Dauria/LeafletMap";
import SlideToConfirm from "@/Components/Dauria/SlideToConfirm";

const fmtDateTime = (iso) =>
    iso
        ? new Date(iso).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
          })
        : "-";

function Modal({ open, onClose, title, children, maxWidth = "max-w-md" }) {
    if (!open) return null;
    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={onClose}
        >
            <div
                className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-base font-bold text-dauria-pine">
                        {title}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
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
                {children}
            </div>
        </div>
    );
}

function InfoBlock({ label, value, accent = false }) {
    return (
        <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                {label}
            </p>
            <p
                className={`mt-1 text-sm ${accent ? "font-bold text-dauria-pine" : "text-gray-700"}`}
            >
                {value || "-"}
            </p>
        </div>
    );
}

function ReasonCombobox({ reasons, value, onChange, error }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const selected = reasons.find((r) => r.value === value);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={`flex w-full items-center justify-between rounded-xl border bg-white px-3 py-2.5 text-left text-sm transition ${
                    error
                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
                        : "border-gray-200 hover:border-dauria-pine/30 focus:border-dauria-pine"
                } focus:outline-none focus:ring-2 focus:ring-dauria-pine/20`}
            >
                <span className={selected ? "text-gray-800" : "text-gray-400"}>
                    {selected ? selected.label : "Pilih alasan pembatalan…"}
                </span>
                <svg
                    className={`h-4 w-4 text-gray-400 transition ${open ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </button>

            {open && (
                <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                    <ul className="max-h-60 overflow-y-auto py-1">
                        {reasons.map((r) => (
                            <li key={r.value}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(r.value);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition ${
                                        value === r.value
                                            ? "bg-dauria-cream/70 font-semibold text-dauria-pine"
                                            : "text-gray-700 hover:bg-dauria-cream/40"
                                    }`}
                                >
                                    <span>{r.label}</span>
                                    {value === r.value && (
                                        <svg
                                            className="h-4 w-4"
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
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default function Show({
    task,
    submission,
    konsumen,
    photos,
    timeline,
    route,
    chatMessages,
    cancelReasons,
    map,
    navigation,
}) {
    const [openModal, setOpenModal] = useState(null);
    const [photoType, setPhotoType] = useState("pickup");
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoViewerUrl, setPhotoViewerUrl] = useState(null);
    const photoInputRef = useRef(null);

    const [callStartedAt, setCallStartedAt] = useState(null);
    const [callElapsed, setCallElapsed] = useState(0);
    const callTimerRef = useRef(null);

    const [messages, setMessages] = useState(chatMessages);
    const [lastSeenId, setLastSeenId] = useState(chatMessages.at(-1)?.id ?? 0);
    const chatEndRef = useRef(null);

    useEffect(() => setMessages(chatMessages), [chatMessages]);

    const fetchMessages = useCallback(async () => {
        try {
            const { data } = await axios.get(
                `/kurir/tasks/${task.id}/messages`,
            );
            setMessages((prev) =>
                prev.length === data.length &&
                prev.at(-1)?.id === data.at(-1)?.id
                    ? prev // tidak ada yang baru, hindari render ulang
                    : data,
            );
        } catch {
            // abaikan, coba lagi pada siklus berikutnya
        }
    }, [task.id]);

    const advanceForm = useForm({});
    const photoForm = useForm({ type: "pickup", photo: null });
    const cancelForm = useForm({ reason: "", note: "" });
    const chatForm = useForm({ message: "" });
    const callForm = useForm({ duration_sec: 0 });

    const photoPickup = photos.find((p) => p.type === "pickup");
    const photoHandover = photos.find((p) => p.type === "handover");

    const isActive = ["assigned", "on_the_way", "delivering"].includes(
        task.status,
    );
    const canAdvance = !!task.nextStatus && !task.requiresPhoto;

    useEffect(() => {
        if (!navigator.geolocation) return;
        const send = () =>
            navigator.geolocation.getCurrentPosition(
                (pos) =>
                    router.patch(
                        "/kurir/location",
                        {
                            latitude: pos.coords.latitude,
                            longitude: pos.coords.longitude,
                        },
                        { preserveState: true, preserveScroll: true, only: [] },
                    ),
                () => {},
                { timeout: 10000 },
            );
        send();
        const timer = setInterval(send, 120000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const interval = openModal === "chat" ? 1500 : 5000;

        const tick = () => {
            if (document.visibilityState === "visible") {
                fetchMessages();
            }
        };

        tick();

        const timer = setInterval(tick, interval);

        return () => clearInterval(timer);
    }, [openModal, fetchMessages]);

    // tandai sudah dibaca saat chat dibuka, dan gulir ke pesan terbaru
    useEffect(() => {
        if (openModal !== "chat") return;
        setLastSeenId(messages.at(-1)?.id ?? 0);
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [openModal, messages]);

    const unreadCount = messages.filter(
        (m) => !m.isMine && m.id > lastSeenId,
    ).length;

    const openPhotoModal = (type) => {
        setPhotoType(type);
        setPhotoPreview(null);
        photoForm.setData({ type, photo: null });
        photoForm.clearErrors();
        setOpenModal("photo");
    };

    const openCancelModal = () => {
        cancelForm.setData({ reason: "", note: "" });
        cancelForm.clearErrors();
        setOpenModal("cancel");
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0] || null;
        photoForm.setData("photo", file);
        photoForm.clearErrors("photo");
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => setPhotoPreview(ev.target.result);
            reader.readAsDataURL(file);
        } else {
            setPhotoPreview(null);
        }
    };

    const submitPhoto = (e) => {
        e.preventDefault();
        photoForm.post(`/kurir/tasks/${task.id}/photos`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setOpenModal(null);
                setPhotoPreview(null);
                photoForm.reset();
            },
        });
    };

    const handleAdvance = () => {
        if (!canAdvance) return;
        advanceForm.patch(`/kurir/tasks/${task.id}/advance`, {
            preserveScroll: true,
        });
    };

    const submitCancel = (e) => {
        e.preventDefault();
        cancelForm.post(`/kurir/tasks/${task.id}/cancel`, {
            preserveScroll: true,
            onSuccess: () => setOpenModal(null),
        });
    };

    const submitChat = (e) => {
        e.preventDefault();
        if (!chatForm.data.message.trim()) return;
        chatForm.post(`/kurir/tasks/${task.id}/messages`, {
            preserveScroll: true,
            onSuccess: () => {
                chatForm.reset("message");
                fetchMessages();
            },
        });
    };

    const startCall = () => {
        setCallStartedAt(Date.now());
        setCallElapsed(0);
        if (callTimerRef.current) clearInterval(callTimerRef.current);
        callTimerRef.current = setInterval(
            () => setCallElapsed((s) => s + 1),
            1000,
        );
        if (consumer.phone) window.location.href = `tel:${consumer.phone}`;
    };

    const finishCall = () => {
        if (callTimerRef.current) clearInterval(callTimerRef.current);
        callForm.setData("duration_sec", callElapsed);
        callForm.post(`/kurir/tasks/${task.id}/call-log`, {
            preserveScroll: true,
            onSuccess: () => {
                setOpenModal(null);
                setCallStartedAt(null);
                setCallElapsed(0);
            },
        });
    };

    const formatElapsed = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${String(sec).padStart(2, "0")}`;
    };

    const cancelReasonIsOther = cancelForm.data.reason === "other";
    const cancelBlocked =
        cancelForm.processing ||
        !cancelForm.data.reason ||
        (cancelReasonIsOther && !cancelForm.data.note.trim());

    const nextSlideLabel = (
        <span className="flex flex-col items-center leading-tight">
            <span className="text-[10px] font-medium uppercase tracking-wider text-dauria-sage">
                Geser untuk
            </span>
            <span className="text-sm font-bold text-dauria-pine">
                {task.nextLabel}
            </span>
        </span>
    );

    return (
        <KurirLayout title="Detail Penjemputan" subtitle={submission.code}>
            <Head title={`Detail Tugas ${submission.code} - Dauria Kurir`} />

            {/* Top bar */}
            <div className="mb-4 flex items-center justify-between gap-2">
                <Link
                    href="/kurir/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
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
                            d="M10 19l-7-7m0 0l7-7m-7 7h18"
                        />
                    </svg>
                    Kembali
                </Link>

                <div className="flex items-center gap-2">
                    {navigation.total > 1 && (
                        <>
                            <Link
                                href={`/kurir/tasks/${navigation.prevTaskId}`}
                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
                                title="Tugas sebelumnya"
                            >
                                ←
                            </Link>
                            <span className="rounded-full bg-dauria-cream px-3 py-1 text-[11px] font-semibold text-dauria-pine">
                                {navigation.currentPosition} /{" "}
                                {navigation.total}
                            </span>
                            <Link
                                href={`/kurir/tasks/${navigation.nextTaskId}`}
                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
                                title="Tugas berikutnya"
                            >
                                →
                            </Link>
                        </>
                    )}
                    <StatusBadge
                        status={task.status}
                        label={task.statusLabel}
                    />
                </div>
            </div>

            {/* ============ ROW 1: Map (60%) + Jarak/Rute & Aksi (40%) ============ */}
            <div className="mb-4 grid gap-4 lg:grid-cols-5">
                {/* Map */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:col-span-3">
                    <LeafletMap map={map} className="h-[52vh] min-h-[420px]" />
                </div>

                {/* Kolom kanan: Jarak & Rute + Aksi */}
                <div className="flex flex-col gap-4 lg:col-span-2">
                    {route && (
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                                Jarak & Rute
                            </p>
                            {route.distanceKm !== null ? (
                                <div className="mb-3 grid grid-cols-2 gap-2">
                                    <div className="rounded-xl bg-dauria-cream/60 p-2 text-center">
                                        <p className="text-[10px] font-semibold uppercase text-dauria-sage">
                                            Jarak
                                        </p>
                                        <p className="text-sm font-bold text-dauria-pine">
                                            {route.distanceKm} km
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-dauria-cream/60 p-2 text-center">
                                        <p className="text-[10px] font-semibold uppercase text-dauria-sage">
                                            ETA
                                        </p>
                                        <p className="text-sm font-bold text-dauria-pine">
                                            {route.durationMin} mnt
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="mb-3 text-[11px] text-dauria-sage">
                                    Aktifkan lokasi untuk estimasi jarak.
                                </p>
                            )}

                            <a
                                href={route.openUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-dauria-pine px-3 py-2 text-xs font-semibold text-white hover:bg-dauria-pine/90"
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
                                        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                </svg>
                                Buka di Google Maps
                            </a>
                        </div>
                    )}

                    {/* Aksi */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                            Aksi Penjemputan
                        </p>

                        {isActive ? (
                            <div className="space-y-3">
                                {task.requiresPhoto && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            openPhotoModal(task.requiresPhoto)
                                        }
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dauria-pine/20 bg-dauria-cream/60 px-4 py-2.5 text-sm font-semibold text-dauria-pine transition hover:bg-dauria-cream"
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
                                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                            />
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                            />
                                        </svg>
                                        Unggah Foto{" "}
                                        {task.requiresPhoto === "pickup"
                                            ? "Pickup"
                                            : "Serah Terima"}
                                    </button>
                                )}

                                {canAdvance && (
                                    <SlideToConfirm
                                        label={nextSlideLabel}
                                        onConfirm={handleAdvance}
                                        processing={advanceForm.processing}
                                    />
                                )}

                                {task.requiresPhoto && (
                                    <p className="text-[11px] leading-relaxed text-amber-700">
                                        Unggah foto bukti terlebih dahulu untuk
                                        membuka geser status berikutnya.
                                    </p>
                                )}

                                {!canAdvance &&
                                    !task.requiresPhoto &&
                                    !task.nextStatus && (
                                        <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-3 text-center text-xs text-gray-500">
                                            Tidak ada aksi status selanjutnya.
                                        </p>
                                    )}
                            </div>
                        ) : (
                            <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-3 text-center text-xs text-gray-500">
                                Tugas sudah {task.statusLabel.toLowerCase()}.
                            </p>
                        )}

                        {task.canCancel && (
                            <>
                                <div className="my-4 border-t border-gray-100" />
                                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-rose-600">
                                    Tindakan Lain
                                </p>
                                <button
                                    type="button"
                                    onClick={openCancelModal}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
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
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                    Batalkan Tugas
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ============ ROW 2: Informasi Konsumen (full width) ============ */}
            <div className="mb-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                            Konsumen
                        </p>
                        <h2 className="mt-1 truncate text-base font-bold text-dauria-pine">
                            {consumer.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-gray-500">
                            {consumer.phone}
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        {unreadCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                                {unreadCount}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => setOpenModal("chat")}
                            className="relative inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
                        >
                            <svg
                                className="h-3.5 w-3.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                />
                            </svg>
                            Chat
                        </button>
                        <button
                            type="button"
                            onClick={() => setOpenModal("call")}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
                        >
                            <svg
                                className="h-3.5 w-3.5"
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
                            Telepon
                        </button>
                    </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <InfoBlock
                        label="Alamat"
                        value={submission.pickupAddress}
                    />
                    <InfoBlock
                        label="Jadwal Pickup"
                        value={submission.pickupScheduleLabel}
                    />
                    <InfoBlock
                        label="Estimasi Berat"
                        value={`${submission.estimatedWeightKg} kg`}
                        accent
                    />
                    <InfoBlock
                        label="Kategori"
                        value={submission.categoryName}
                    />
                </div>

                {submission.notes && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">
                            Catatan Konsumen
                        </p>
                        <p className="mt-1 text-sm text-amber-900">
                            {submission.notes}
                        </p>
                    </div>
                )}
            </div>

            {/* ============ ROW 3: Bukti Foto (1/2) + Riwayat Status (1/2) ============ */}
            <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                        Bukti Foto
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        {["pickup", "handover"].map((type) => {
                            const p = photos.find((x) => x.type === type);
                            const label =
                                type === "pickup"
                                    ? "Pickup (dari konsumen)"
                                    : "Serah Terima (di hub)";
                            return (
                                <div key={type}>
                                    <p className="mb-1.5 text-[11px] font-semibold text-gray-600">
                                        {label}
                                    </p>
                                    {p ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPhotoViewerUrl(p.url)
                                            }
                                            className="block w-full overflow-hidden rounded-xl border border-gray-100 transition hover:ring-2 hover:ring-dauria-pine/30"
                                        >
                                            <img
                                                src={p.url}
                                                alt={label}
                                                className="h-32 w-full object-cover"
                                            />
                                        </button>
                                    ) : (
                                        <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-[11px] text-gray-400">
                                            Belum ada foto
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                        Riwayat Status
                    </p>
                    <ol className="mt-3 space-y-3">
                        {timeline.length === 0 && (
                            <li className="text-xs text-gray-500">
                                Belum ada perubahan status.
                            </li>
                        )}
                        {timeline.map((log, idx) => (
                            <li key={log.id} className="flex gap-3">
                                <div className="mt-0.5 flex flex-col items-center">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-dauria-pine text-[9px] font-bold text-white">
                                        {timeline.length - idx}
                                    </span>
                                    {idx < timeline.length - 1 && (
                                        <span className="mt-1 h-full w-px flex-1 bg-gray-200" />
                                    )}
                                </div>
                                <div className="flex-1 pb-1">
                                    <p className="text-xs font-semibold text-gray-800">
                                        {log.label}
                                    </p>
                                    <p className="text-[11px] text-dauria-sage">
                                        {fmtDateTime(log.at)}
                                    </p>
                                    {log.note && (
                                        <p className="mt-0.5 text-[11px] text-gray-500">
                                            {log.note}
                                        </p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>

            {/* ===================== MODALS ===================== */}

            {/* Photo Upload — FR-19 */}
            <Modal
                open={openModal === "photo"}
                onClose={() => setOpenModal(null)}
                title={`Unggah Foto ${photoType === "pickup" ? "Pickup" : "Serah Terima"}`}
            >
                <form onSubmit={submitPhoto} className="space-y-4">
                    <p className="text-xs leading-relaxed text-gray-600">
                        {photoType === "pickup"
                            ? "Ambil foto tekstil saat diterima dari konsumen."
                            : "Ambil foto saat serah terima di Sorting Hub."}
                    </p>

                    <div className="flex justify-center">
                        {photoPreview ? (
                            <img
                                src={photoPreview}
                                alt="Preview"
                                className="h-40 w-full rounded-xl object-cover"
                            />
                        ) : (
                            <div className="flex h-40 w-full items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-xs text-gray-400">
                                Belum ada foto dipilih
                            </div>
                        )}
                    </div>

                    <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoChange}
                        className="hidden"
                        id="photo-input"
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                if (photoInputRef.current) {
                                    photoInputRef.current.setAttribute(
                                        "capture",
                                        "environment",
                                    );
                                    photoInputRef.current.click();
                                }
                            }}
                            className="cursor-pointer rounded-xl bg-dauria-pine px-3 py-2 text-center text-xs font-semibold text-white hover:bg-dauria-pine/90"
                        >
                            Buka Kamera
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                if (photoInputRef.current) {
                                    photoInputRef.current.removeAttribute(
                                        "capture",
                                    );
                                    photoInputRef.current.click();
                                }
                            }}
                            className="cursor-pointer rounded-xl border border-gray-200 px-3 py-2 text-center text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
                        >
                            Pilih dari Galeri
                        </button>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-2.5 text-[11px] leading-relaxed text-gray-500">
                        <strong>Catatan:</strong> kamera akan meminta izin akses
                        ke perangkat Anda. Format didukung: JPG, PNG, WEBP, GIF.
                        Ukuran maksimal 5 MB.
                    </div>

                    {photoForm.errors.photo && (
                        <p className="text-xs text-rose-600">
                            {photoForm.errors.photo}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={photoForm.processing || !photoForm.data.photo}
                        className="w-full rounded-xl bg-dauria-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-dauria-pine/90 disabled:opacity-60"
                    >
                        {photoForm.processing
                            ? "Mengunggah…"
                            : "Simpan & Lanjutkan Tugas"}
                    </button>
                </form>
            </Modal>

            {/* Cancel — FR-21 */}
            <Modal
                open={openModal === "cancel"}
                onClose={() => setOpenModal(null)}
                title="Batalkan Penjemputan"
            >
                <form onSubmit={submitCancel} className="space-y-4">
                    <p className="text-xs leading-relaxed text-gray-600">
                        Pilih alasan pembatalan. Tugas akan ditandai gagal dan
                        konsumen akan diberi tahu.
                    </p>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                            Alasan Pembatalan
                        </label>
                        <ReasonCombobox
                            reasons={cancelReasons}
                            value={cancelForm.data.reason}
                            onChange={(v) => cancelForm.setData("reason", v)}
                            error={cancelForm.errors.reason}
                        />
                        {cancelForm.errors.reason && (
                            <p className="mt-1 text-xs text-rose-600">
                                {cancelForm.errors.reason}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                            Catatan Tambahan{" "}
                            {cancelReasonIsOther ? "(wajib)" : "(opsional)"}
                        </label>
                        <textarea
                            value={cancelForm.data.note}
                            onChange={(e) =>
                                cancelForm.setData("note", e.target.value)
                            }
                            rows={3}
                            maxLength={500}
                            className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                                cancelReasonIsOther &&
                                !cancelForm.data.note.trim()
                                    ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
                                    : "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20"
                            }`}
                            placeholder={
                                cancelReasonIsOther
                                    ? "Jelaskan alasan pembatalan..."
                                    : "Contoh: konsumen tidak ada di tempat setelah dihubungi 3x"
                            }
                        />
                        {cancelReasonIsOther &&
                            !cancelForm.data.note.trim() && (
                                <p className="mt-1 text-[11px] text-rose-600">
                                    Wajib menyertakan alasan.
                                </p>
                            )}
                        {cancelForm.errors.note && (
                            <p className="mt-1 text-xs text-rose-600">
                                {cancelForm.errors.note}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setOpenModal(null)}
                            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                        >
                            Tidak Jadi
                        </button>
                        <button
                            type="submit"
                            disabled={cancelBlocked}
                            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                            {cancelForm.processing
                                ? "Memproses…"
                                : "Konfirmasi Pembatalan"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Chat — FR-20 */}
            <Modal
                open={openModal === "chat"}
                onClose={() => setOpenModal(null)}
                title={`Chat · ${konsumen.name}`}
            >
                <div className="flex h-72 flex-col">
                    <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-gray-100 bg-gray-50 p-3">
                        {messages.length === 0 && (
                            <p className="text-center text-xs text-gray-400">
                                Belum ada pesan.
                            </p>
                        )}
                        {messages.map((m) => {
                            const mine = m.isMine === true;
                            return (
                                <div
                                    key={m.id}
                                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${
                                            mine
                                                ? "bg-dauria-pine text-white"
                                                : "bg-white text-gray-700 border border-gray-200"
                                        }`}
                                    >
                                        {!mine && m.senderName && (
                                            <p className="mb-0.5 text-[10px] font-semibold opacity-70">
                                                {m.senderName}
                                            </p>
                                        )}
                                        <p>{m.message}</p>
                                        <p
                                            className={`mt-0.5 text-[10px] ${mine ? "text-white/70" : "text-gray-400"}`}
                                        >
                                            {fmtDateTime(m.at)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={chatEndRef} />
                    </div>
                    <form onSubmit={submitChat} className="mt-3 flex gap-2">
                        <input
                            type="text"
                            value={chatForm.data.message}
                            onChange={(e) =>
                                chatForm.setData("message", e.target.value)
                            }
                            placeholder="Tulis pesan…"
                            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-dauria-pine focus:outline-none focus:ring-2 focus:ring-dauria-pine/20"
                        />
                        <button
                            type="submit"
                            disabled={
                                chatForm.processing ||
                                !chatForm.data.message.trim()
                            }
                            className="rounded-xl bg-dauria-pine px-4 py-2 text-sm font-semibold text-white hover:bg-dauria-pine/90 disabled:opacity-60"
                        >
                            Kirim
                        </button>
                    </form>
                </div>
            </Modal>

            {/* Call — FR-20 */}
            <Modal
                open={openModal === "call"}
                onClose={() => {
                    if (callTimerRef.current)
                        clearInterval(callTimerRef.current);
                    setOpenModal(null);
                }}
                title="Telepon Konsumen"
            >
                <div className="space-y-4 text-center">
                    <p className="text-sm text-gray-600">
                        Panggil nomor berikut:
                    </p>
                    <p className="text-xl font-bold text-dauria-pine">
                        {consumer.phone}
                    </p>

                    {callStartedAt && (
                        <p className="text-sm text-dauria-sage">
                            Durasi: {formatElapsed(callElapsed)}
                        </p>
                    )}

                    <div className="flex justify-center gap-2">
                        {!callStartedAt ? (
                            <button
                                type="button"
                                onClick={startCall}
                                className="rounded-xl bg-dauria-pine px-4 py-2 text-sm font-semibold text-white hover:bg-dauria-pine/90"
                            >
                                Buka Aplikasi Telepon
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={finishCall}
                                disabled={callForm.processing}
                                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                            >
                                {callForm.processing
                                    ? "Menyimpan…"
                                    : "Akhiri & Catat Panggilan"}
                            </button>
                        )}
                    </div>
                </div>
            </Modal>

            {/* Photo Viewer — preview in-app */}
            {photoViewerUrl && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 p-4"
                    onClick={() => setPhotoViewerUrl(null)}
                    role="dialog"
                    aria-modal="true"
                >
                    <button
                        type="button"
                        onClick={() => setPhotoViewerUrl(null)}
                        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                        aria-label="Tutup preview"
                    >
                        <svg
                            className="h-5 w-5"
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
                    <img
                        src={photoViewerUrl}
                        alt="Bukti foto"
                        className="max-h-[90vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </KurirLayout>
    );
}
