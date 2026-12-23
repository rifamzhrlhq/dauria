import { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import KurirLayout from "@/Layouts/KurirLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";

const fmtDateTime = (iso) =>
    iso ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";

export default function HistoryShow({ task, submission, consumer, photos, timeline }) {
    const [photoViewerUrl, setPhotoViewerUrl] = useState(null);

    return (
        <KurirLayout title="Detail Riwayat" subtitle={submission.code}>
            <Head title={`Riwayat ${submission.code} - Dauria Kurir`} />

            <div className="mb-4 flex items-center justify-between">
                <Link
                    href="/kurir/history"
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Kembali
                </Link>
                <StatusBadge status={task.status} label={task.statusLabel} />
            </div>

            {task.status === "cancelled" && (
                <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                        Tugas Dibatalkan
                    </p>
                    <p className="mt-1 text-sm font-semibold text-rose-800">
                        {task.cancelReasonLabel}
                    </p>
                    {task.cancelNote && (
                        <p className="mt-1 text-xs text-rose-700">{task.cancelNote}</p>
                    )}
                    <p className="mt-1 text-[11px] text-rose-600">
                        {fmtDateTime(task.cancelledAt)}
                    </p>
                </div>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-dauria-sage">
                        Konsumen
                    </p>
                    <p className="mt-1 text-sm font-bold text-dauria-pine">{consumer.name}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{consumer.phone}</p>

                    <div className="mt-4 space-y-2 text-sm">
                        <div>
                            <p className="text-[11px] font-semibold uppercase text-dauria-sage">Alamat</p>
                            <p className="text-gray-700">{submission.pickupAddress || "-"}</p>
                        </div>
                        <div>
                            <p className="text-[11px] font-semibold uppercase text-dauria-sage">Jadwal</p>
                            <p className="text-gray-700">{fmtDateTime(submission.pickupSchedule)}</p>
                        </div>
                        <div>
                            <p className="text-[11px] font-semibold uppercase text-dauria-sage">Berat</p>
                            <p className="text-gray-700">{submission.estimatedWeightKg} kg</p>
                        </div>
                        {submission.notes && (
                            <div>
                                <p className="text-[11px] font-semibold uppercase text-dauria-sage">Catatan</p>
                                <p className="text-gray-700">{submission.notes}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-dauria-sage">
                        Bukti Foto
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        {["pickup", "handover"].map((type) => {
                            const p = photos.find((x) => x.type === type);
                            const label = type === "pickup" ? "Pickup" : "Serah Terima";
                            return (
                                <div key={type}>
                                    <p className="mb-1.5 text-[11px] font-semibold text-gray-600">{label}</p>
                                    {p ? (
                                        <button
                                            type="button"
                                            onClick={() => setPhotoViewerUrl(p.url)}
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
                                            Tidak tersedia
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-dauria-sage">
                    Riwayat Status
                </p>
                <ol className="mt-3 space-y-3">
                    {timeline.length === 0 && (
                        <li className="text-xs text-gray-500">Tidak ada catatan status.</li>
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
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-gray-800">{log.label}</p>
                                <p className="text-[11px] text-dauria-sage">{fmtDateTime(log.at)}</p>
                                {log.note && (
                                    <p className="mt-0.5 text-[11px] text-gray-500">{log.note}</p>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            </div>

            {/* Photo viewer overlay */}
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
        </KurirLayout>
    );
}