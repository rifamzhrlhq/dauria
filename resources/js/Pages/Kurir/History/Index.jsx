import { Head, Link, router } from "@inertiajs/react";
import KurirLayout from "@/Layouts/KurirLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";

const fmtDateTime = (iso) =>
    iso ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";

const FILTERS = [
    { key: "all", label: "Semua" },
    { key: "completed", label: "Selesai" },
    { key: "cancelled", label: "Dibatalkan" },
];

export default function HistoryIndex({ tasks, filter }) {
    const items = tasks.data || [];
    const links = tasks.links || [];

    const setFilter = (key) => {
        router.get("/kurir/history", { status: key }, { preserveState: true, replace: true });
    };

    return (
        <KurirLayout title="Riwayat Penjemputan" subtitle="Daftar tugas penjemputan yang telah selesai atau dibatalkan.">
            <Head title="Riwayat Penjemputan - Dauria Kurir" />

            <div className="mb-4 flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                    <button key={f.key} type="button" onClick={() => setFilter(f.key)}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                            filter === f.key
                                ? "bg-dauria-pine text-white"
                                : "border border-gray-200 bg-white text-gray-600 hover:bg-dauria-cream"
                        }`}>
                        {f.label}
                    </button>
                ))}
            </div>

            {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
                    <p className="text-sm font-semibold text-dauria-pine">Belum ada riwayat penjemputan</p>
                    <p className="mt-1 text-xs text-dauria-sage">Tugas yang selesai atau dibatalkan akan muncul di sini.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {items.map((t) => (
                        <article key={t.id}
                            className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-md bg-dauria-cream px-2 py-0.5 font-mono text-[11px] text-dauria-sage">
                                    {t.code}
                                </span>
                                <StatusBadge status={t.status} label={t.statusLabel} />
                            </div>
                            <h3 className="mt-2 text-sm font-bold text-gray-800">{t.konsumenName}</h3>
                            <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{t.address}</p>

                            <div className="mt-3 flex items-center justify-between text-xs">
                                <div className="text-dauria-sage">
                                    {t.status === "completed"
                                        ? `Selesai: ${fmtDateTime(t.completedAt)}`
                                        : `Batal: ${fmtDateTime(t.cancelledAt)}`}
                                    {t.cancelReasonLabel && (
                                        <span className="ml-1 text-rose-600">· {t.cancelReasonLabel}</span>
                                    )}
                                </div>
                                <Link href={`/kurir/history/${t.id}`}
                                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-dauria-pine hover:bg-dauria-cream">
                                    Lihat Detail
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {links.length > 3 && (
                <div className="mt-6 flex justify-center gap-1">
                    {links.map((l, i) => (
                        l.url ? (
                            <Link key={i} href={l.url}
                                preserveState
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                    l.active ? "bg-dauria-pine text-white" : "border border-gray-200 bg-white text-gray-600 hover:bg-dauria-cream"
                                }`}
                                dangerouslySetInnerHTML={{ __html: l.label }} />
                        ) : (
                            <span key={i} className="rounded-lg px-3 py-1.5 text-xs text-gray-300"
                                dangerouslySetInnerHTML={{ __html: l.label }} />
                        )
                    ))}
                </div>
            )}
        </KurirLayout>
    );
}