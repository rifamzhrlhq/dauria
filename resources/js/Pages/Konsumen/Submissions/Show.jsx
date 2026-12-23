import { useEffect, useRef, useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import KonsumenLayout from "@/Layouts/KonsumenLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";

const fmtDateTime = (iso) =>
    iso
        ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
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
                    <h3 className="text-base font-bold text-dauria-pine">{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                {children}
            </div>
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
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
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
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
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

/* ---------- Tracking steps ---------- */

const PICKUP_STEPS = [
    { key: "pending", label: "Pengajuan Diterima", desc: "Menunggu penugasan kurir." },
    { key: "courier_assigned", label: "Kurir Ditugaskan", desc: "Kurir akan menjemput paket di alamat Anda." },
    { key: "in_transit", label: "Dalam Perjalanan ke Hub", desc: "Paket sedang dibawa kurir menuju Sorting Hub Dauria." },
    { key: "at_hub", label: "Diterima di Sorting Hub", desc: "Paket tiba di Sorting Hub dan menunggu penimbangan & sortir." },
    { key: "verified", label: "Terverifikasi & Poin Masuk", desc: "Berat terkonfirmasi dan poin hijau telah masuk ke saldomu." },
];

const DROPOFF_STEPS = [
    { key: "pending", label: "Pengajuan Diterima", desc: "Menunggu pengantaran mandiri ke Sorting Hub." },
    { key: "at_hub", label: "Diterima di Sorting Hub", desc: "Paket tiba di Sorting Hub dan menunggu penimbangan & sortir." },
    { key: "verified", label: "Terverifikasi & Poin Masuk", desc: "Berat terkonfirmasi dan poin hijau telah masuk ke saldomu." },
];

const PICKUP_TASK_STEPS = [
    { key: "assigned", label: "Ditugaskan" },
    { key: "on_the_way", label: "Sedang Berangkat" },
    { key: "delivering", label: "Sedang Diantar" },
    { key: "completed", label: "Selesai" },
];

function PickupTaskProgress({ task }) {
    const currentIdx = PICKUP_TASK_STEPS.findIndex((s) => s.key === task.status);
    const isCancelled = task.status === "cancelled";
    const isCompleted = task.status === "completed";

    if (isCancelled) {
        return (
            <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50/70 p-2.5 text-[11px] leading-relaxed text-rose-700">
                Tugas penjemputan ini dibatalkan
                {task.cancelReasonLabel && (
                    <>
                        {" "}· <strong>{task.cancelReasonLabel}</strong>
                    </>
                )}
                {task.cancelNote && <> — {task.cancelNote}</>}
            </div>
        );
    }

    return (
        <div className="mt-2 rounded-lg border border-dauria-pine/10 bg-dauria-cream/40 p-2.5">
            <div className="flex items-center gap-1.5">
                {PICKUP_TASK_STEPS.map((s, i) => {
                    const done = isCompleted || currentIdx >= i;
                    const active = !isCompleted && currentIdx === i;
                    return (
                        <div key={s.key} className="flex flex-1 items-center gap-1.5">
                            <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold ${
                                    done
                                        ? "bg-dauria-pine text-white"
                                        : active
                                        ? "bg-amber-500 text-white"
                                        : "bg-gray-200 text-gray-400"
                                }`}
                            >
                                {done ? "✓" : i + 1}
                            </span>
                            <span
                                className={`truncate text-[10px] font-semibold ${
                                    done ? "text-dauria-pine" : active ? "text-amber-700" : "text-gray-400"
                                }`}
                            >
                                {s.label}
                            </span>
                            {i < PICKUP_TASK_STEPS.length - 1 && (
                                <span
                                    className={`h-px flex-1 ${
                                        done && currentIdx > i ? "bg-dauria-pine" : "bg-gray-200"
                                    }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function SubmissionTracker({ submission, pickupTask }) {
    const isSelfDropoff = ["self_dropoff", "dropoff"].includes(submission.delivery_method);
    const steps = isSelfDropoff ? DROPOFF_STEPS : PICKUP_STEPS;
    const currentIdx = steps.findIndex((s) => s.key === submission.status);
    const isCancelled = submission.status === "cancelled";

    if (isCancelled) {
        return (
            <div className="rounded-xl border border-dauria-rose/30 bg-dauria-blush/25 p-4 text-xs leading-relaxed text-[#8A4F4F]">
                Pengajuan setoran ini telah dibatalkan dan tidak diproses lebih lanjut.
            </div>
        );
    }

    return (
        <ol className="mt-6 space-y-6 border-l-2 border-dauria-cream pl-5">
            {steps.map((step, idx) => {
                const isDone = currentIdx >= idx;
                const isCurrent = currentIdx === idx;
                return (
                    <li key={step.key} className="relative">
                        <span
                            className={`absolute -left-[27px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                                isDone ? "border-dauria-pine bg-dauria-pine" : "border-gray-300 bg-white"
                            }`}
                        />
                        <div className="flex items-center gap-2">
                            <h3
                                className={`text-xs font-bold ${
                                    isDone ? "text-dauria-pine" : "text-gray-400"
                                }`}
                            >
                                {step.label}
                            </h3>
                            {isCurrent && (
                                <span className="rounded-full bg-dauria-cream px-2 py-0.5 text-[10px] font-semibold text-dauria-pine">
                                    Saat Ini
                                </span>
                            )}
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500">{step.desc}</p>

                        {!isSelfDropoff && step.key === "courier_assigned" && pickupTask && (
                            <PickupTaskProgress task={pickupTask} />
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

/* ---------- Main page ---------- */

export default function SubmissionShow({
    submission,
    pickupTask = null,
    courier = null,
    photos = [],
    timeline = [],
    chatMessages = [],
    consumerCancelReasons = [],
}) {
    const [openModal, setOpenModal] = useState(null); // "cancel" | "chat"
    const [photoViewerUrl, setPhotoViewerUrl] = useState(null);
    const [chatOpen, setChatOpen] = useState(false);
    const chatForm = useForm({ message: "" });
    const cancelForm = useForm({ reason: "", note: "" });
    const chatEndRef = useRef(null);

    const isSelfDropoff = ["self_dropoff", "dropoff"].includes(submission.delivery_method);
    const canCancel = ["pending", "courier_assigned"].includes(submission.status);
    const canChat = Boolean(pickupTask?.canChat && courier);
    const isCancelled = submission.status === "cancelled";

    const estKg = Number((submission.estimated_weight_grams ?? 0) / 1000).toLocaleString("id-ID", {
        maximumFractionDigits: 2,
    });
    const verKg =
        submission.actual_weight_grams != null
            ? Number(submission.actual_weight_grams / 1000).toLocaleString("id-ID", {
                  maximumFractionDigits: 2,
              })
            : null;
    const pointsEarned = Number(submission.points_awarded ?? submission.points_earned ?? 0);

    // Polling update props saat kurir aktif
    useEffect(() => {
        if (!canChat) return;
        const timer = setInterval(() => {
            router.reload({
                only: ["submission", "pickupTask", "courier", "photos", "timeline", "chatMessages"],
            });
        }, 8000);
        return () => clearInterval(timer);
    }, [canChat]);

    // Polling chat saat modal chat terbuka
    useEffect(() => {
        if (!chatOpen) return;
        router.reload({ only: ["chatMessages"] });
        const timer = setInterval(() => {
            router.reload({ only: ["chatMessages"] });
        }, 4000);
        return () => clearInterval(timer);
    }, [chatOpen]);

    // Auto-scroll chat
    useEffect(() => {
        if (chatOpen) {
            setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
        }
    }, [chatOpen, chatMessages.length]);

    const submitChat = (e) => {
        e.preventDefault();
        if (!chatForm.data.message.trim()) return;
        chatForm.post(`/konsumen/submissions/${submission.id}/messages`, {
            preserveScroll: true,
            onSuccess: () => chatForm.reset("message"),
        });
    };

    const openCancelModal = () => {
        cancelForm.setData({ reason: "", note: "" });
        cancelForm.clearErrors();
        setOpenModal("cancel");
    };

    const submitCancel = (e) => {
        e.preventDefault();
        cancelForm.patch(`/konsumen/submissions/${submission.id}/cancel`, {
            preserveScroll: true,
            onSuccess: () => {
                setOpenModal(null);
                cancelForm.reset();
            },
        });
    };

    const cancelReasonIsOther = cancelForm.data.reason === "other";
    const cancelBlocked =
        cancelForm.processing ||
        !cancelForm.data.reason ||
        (cancelReasonIsOther && !cancelForm.data.note.trim());

    return (
        <KonsumenLayout
            title={`Detail Setoran ${submission.submission_code || `#SUB-${submission.id}`}`}
            subtitle="Pantau progres perjalanan paket tekstilmu hingga verifikasi poin di Sorting Hub."
            actions={
                <div className="flex items-center gap-2">
                    {canCancel && (
                        <button
                            type="button"
                            onClick={openCancelModal}
                            className="rounded-xl border border-dauria-rose/40 bg-dauria-blush/30 px-3.5 py-2 text-xs font-semibold text-[#8A4F4F] hover:bg-dauria-blush/60"
                        >
                            Batalkan Pengajuan
                        </button>
                    )}
                    <Link
                        href="/konsumen/submissions"
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600 hover:border-dauria-pine hover:text-dauria-pine"
                    >
                        ← Semua Setoran
                    </Link>
                </div>
            }
        >
            <Head title={`Lacak ${submission.submission_code || "Setoran"} - Dauria`} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* ============ KOLOM KIRI (7) ============ */}
                <div className="space-y-4 lg:col-span-7">
                    <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                            <h2 className="text-sm font-bold text-dauria-pine">Status Perjalanan Paket</h2>
                            <StatusBadge status={submission.status} />
                        </div>
                        <SubmissionTracker submission={submission} pickupTask={pickupTask} />
                    </section>

                    {pickupTask && timeline.length > 0 && (
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                            <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                                Riwayat Penjemputan
                            </h2>
                            <ol className="mt-4 space-y-3">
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
                                            <p className="text-xs font-semibold text-gray-800">{log.label}</p>
                                            <p className="text-[11px] text-dauria-sage">{fmtDateTime(log.at)}</p>
                                            {log.note && (
                                                <p className="mt-0.5 text-[11px] text-gray-500">{log.note}</p>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    )}

                    {photos.length > 0 && (
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                            <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                                Bukti Foto Penjemputan
                            </h2>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                {["pickup", "handover"].map((type) => {
                                    const p = photos.find((x) => x.type === type);
                                    const label =
                                        type === "pickup"
                                            ? "Pickup (saat diambil kurir)"
                                            : "Serah Terima (di hub)";
                                    return (
                                        <div key={type}>
                                            <p className="mb-1.5 text-[11px] font-semibold text-gray-600">
                                                {label}
                                            </p>
                                            {p ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setPhotoViewerUrl(p.url)}
                                                    className="block w-full overflow-hidden rounded-xl border border-gray-100 transition hover:ring-2 hover:ring-dauria-pine/30"
                                                >
                                                    <img
                                                        src={p.url}
                                                        alt={label}
                                                        className="h-36 w-full object-cover"
                                                    />
                                                </button>
                                            ) : (
                                                <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-[11px] text-gray-400">
                                                    Belum ada foto
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>

                {/* ============ KOLOM KANAN (5) ============ */}
                <aside className="space-y-4 lg:col-span-5">
                    {!isSelfDropoff && courier && (
                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                                Kurir Penjemputan
                            </p>
                            <div className="mt-2 flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-dauria-pine">
                                        {courier.name}
                                    </p>
                                    {courier.phone ? (
                                        <a
                                            href={`tel:${courier.phone}`}
                                            className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-dauria-pine hover:underline"
                                        >
                                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            {courier.phone}
                                        </a>
                                    ) : (
                                        <p className="mt-0.5 text-xs text-gray-400">—</p>
                                    )}
                                    {(courier.vehicleType || courier.vehiclePlate) && (
                                        <p className="mt-1 text-[11px] text-dauria-sage">
                                            {courier.vehicleType || "Kendaraan"}
                                            {courier.vehiclePlate && ` · ${courier.vehiclePlate}`}
                                        </p>
                                    )}
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                    {canChat && (
                                        <button
                                            type="button"
                                            onClick={() => setChatOpen(true)}
                                            title="Chat kurir"
                                            className="rounded-xl border border-gray-200 p-2 text-dauria-pine transition hover:bg-dauria-cream"
                                        >
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>
                            {!canChat && (
                                <p className="mt-3 rounded-lg bg-dauria-cream/60 px-3 py-2 text-[11px] leading-relaxed text-dauria-sage">
                                    Chat hanya tersedia selama kurir masih aktif mengantar paket. Setelah selesai,
                                    gunakan kontak darurat Dauria bila perlu.
                                </p>
                            )}
                            {pickupTask && (
                                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                                    <span className="text-[11px] font-semibold uppercase tracking-wide text-dauria-sage">
                                        Status Pickup
                                    </span>
                                    <StatusBadge status={pickupTask.status} label={pickupTask.statusLabel} />
                                </div>
                            )}
                        </div>
                    )}

                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                        <h2 className="border-b border-gray-100 pb-3 text-sm font-bold text-dauria-pine">
                            Rincian Paket & Poin
                        </h2>
                        <dl className="mt-4 space-y-3 text-xs">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Kategori Tekstil</dt>
                                <dd className="font-semibold text-gray-800">
                                    {submission.category?.name || "-"}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Metode Penyerahan</dt>
                                <dd className="font-semibold text-gray-800">
                                    {isSelfDropoff ? "Antar ke Sorting Hub" : "Dijemput Kurir"}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Perkiraan Berat Awal</dt>
                                <dd className="font-semibold text-gray-800">{estKg} kg</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Berat Aktual Terverifikasi</dt>
                                <dd className="font-bold text-dauria-pine">
                                    {verKg ? `${verKg} kg` : "Menunggu timbang hub"}
                                </dd>
                            </div>
                            <div className="flex justify-between border-t border-gray-100 pt-3">
                                <dt className="font-semibold text-gray-700">Poin Diperoleh</dt>
                                <dd className="text-sm font-bold text-dauria-pine">
                                    {pointsEarned > 0
                                        ? `+${pointsEarned.toLocaleString("id-ID")} pts`
                                        : "Menunggu verifikasi"}
                                </dd>
                            </div>
                        </dl>

                        {isSelfDropoff && submission.sorting_hub && (
                            <div className="mt-4 rounded-xl bg-dauria-cream/50 p-3.5 text-xs">
                                <div className="font-semibold text-dauria-pine">Sorting Hub Tujuan</div>
                                <p className="mt-1 font-medium text-gray-800">
                                    {submission.sorting_hub.name}
                                </p>
                                {submission.sorting_hub.address && (
                                    <p className="mt-0.5 text-gray-600">
                                        {submission.sorting_hub.address}
                                    </p>
                                )}
                            </div>
                        )}

                        {submission.pickup_address && (
                            <div className="mt-4 rounded-xl bg-dauria-cream/50 p-3.5 text-xs">
                                <div className="font-semibold text-dauria-pine">Alamat Penjemputan</div>
                                <p className="mt-1 text-gray-600">{submission.pickup_address}</p>
                            </div>
                        )}

                        {submission.notes && (
                            <div className="mt-3 rounded-xl border border-gray-100 p-3.5 text-xs">
                                <div className="font-semibold text-gray-700">Catatan</div>
                                <p className="mt-1 text-gray-500">{submission.notes}</p>
                            </div>
                        )}
                    </div>

                    {isCancelled && (submission.cancel_reason || submission.cancel_note) && (
                        <div className="rounded-2xl border border-dauria-rose/30 bg-dauria-blush/20 p-4 text-xs leading-relaxed text-[#8A4F4F]">
                            <p className="font-bold">Pengajuan dibatalkan</p>
                            {submission.cancel_reason && (
                                <p className="mt-1">
                                    Alasan:{" "}
                                    <strong>
                                        {consumerCancelReasons.find((r) => r.value === submission.cancel_reason)?.label ||
                                            submission.cancel_reason}
                                    </strong>
                                </p>
                            )}
                            {submission.cancel_note && (
                                <p className="mt-0.5 text-[11px] text-[#8A4F4F]/80">
                                    {submission.cancel_note}
                                </p>
                            )}
                        </div>
                    )}
                </aside>
            </div>

            {/* ===================== MODALS ===================== */}

            {/* Chat */}
            <Modal open={chatOpen} onClose={() => setChatOpen(false)} title={`Chat · ${courier?.name || "Kurir"}`}>
                <div className="flex h-80 flex-col">
                    <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-gray-100 bg-gray-50 p-3">
                        {chatMessages.length === 0 && (
                            <p className="text-center text-xs text-gray-400">
                                Belum ada pesan. Mulai percakapan dengan kurir.
                            </p>
                        )}
                        {chatMessages.map((m) => {
                            const mine = m.isMine === true;
                            return (
                                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                                    <div
                                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${
                                            mine
                                                ? "bg-dauria-pine text-white"
                                                : "border border-gray-200 bg-white text-gray-700"
                                        }`}
                                    >
                                        {!mine && m.senderName && (
                                            <p className="mb-0.5 text-[10px] font-semibold opacity-70">
                                                {m.senderName}
                                            </p>
                                        )}
                                        <p>{m.message}</p>
                                        <p
                                            className={`mt-0.5 text-[10px] ${
                                                mine ? "text-white/70" : "text-gray-400"
                                            }`}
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
                            onChange={(e) => chatForm.setData("message", e.target.value)}
                            placeholder="Tulis pesan ke kurir…"
                            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-dauria-pine focus:outline-none focus:ring-2 focus:ring-dauria-pine/20"
                        />
                        <button
                            type="submit"
                            disabled={chatForm.processing || !chatForm.data.message.trim()}
                            className="rounded-xl bg-dauria-pine px-4 py-2 text-sm font-semibold text-white hover:bg-dauria-pine/90 disabled:opacity-60"
                        >
                            {chatForm.processing ? "Mengirim…" : "Kirim"}
                        </button>
                    </form>
                    {chatForm.errors.message && (
                        <p className="mt-1 text-xs text-rose-600">{chatForm.errors.message}</p>
                    )}
                </div>
            </Modal>

            {/* Cancel with reason */}
            <Modal
                open={openModal === "cancel"}
                onClose={() => setOpenModal(null)}
                title="Batalkan Pengajuan Setoran"
            >
                <form onSubmit={submitCancel} className="space-y-4">
                    <p className="text-xs leading-relaxed text-gray-600">
                        Pengajuan akan dibatalkan dan kurir tidak akan menjemput paket Anda. Tindakan
                        ini tidak dapat diurungkan.
                    </p>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                            Alasan Pembatalan
                        </label>
                        <ReasonCombobox
                            reasons={consumerCancelReasons}
                            value={cancelForm.data.reason}
                            onChange={(v) => cancelForm.setData("reason", v)}
                            error={cancelForm.errors.reason}
                        />
                        {cancelForm.errors.reason && (
                            <p className="mt-1 text-xs text-rose-600">{cancelForm.errors.reason}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                            Catatan Tambahan {cancelReasonIsOther ? "(wajib)" : "(opsional)"}
                        </label>
                        <textarea
                            value={cancelForm.data.note}
                            onChange={(e) => cancelForm.setData("note", e.target.value)}
                            rows={3}
                            maxLength={500}
                            className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                                cancelReasonIsOther && !cancelForm.data.note.trim()
                                    ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
                                    : "border-gray-200 focus:border-dauria-pine focus:ring-dauria-pine/20"
                            }`}
                            placeholder={
                                cancelReasonIsOther
                                    ? "Jelaskan alasan pembatalan..."
                                    : "Contoh: salah pilih kategori, alamat baru, dll."
                            }
                        />
                        {cancelReasonIsOther && !cancelForm.data.note.trim() && (
                            <p className="mt-1 text-[11px] text-rose-600">
                                Alasan "Lainnya" wajib disertai catatan.
                            </p>
                        )}
                        {cancelForm.errors.note && (
                            <p className="mt-1 text-xs text-rose-600">{cancelForm.errors.note}</p>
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
                            {cancelForm.processing ? "Memproses…" : "Konfirmasi Pembatalan"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Photo viewer */}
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
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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
        </KonsumenLayout>
    );
}