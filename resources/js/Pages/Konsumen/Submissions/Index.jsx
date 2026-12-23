import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import KonsumenLayout from "@/Layouts/KonsumenLayout";
import StatusBadge from "@/Components/Dauria/StatusBadge";
import Pagination from "@/Components/Dauria/Pagination";

const STATUS_TABS = [
    { value: "all", label: "Semua Setoran" },
    { value: "pending", label: "Menunggu Kurir" },
    { value: "courier_assigned", label: "Kurir Ditugaskan" },
    { value: "in_transit", label: "Dalam Perjalanan" },
    { value: "at_hub", label: "Di Sorting Hub" },
    { value: "verified", label: "Terverifikasi" },
    { value: "rejected", label: "Ditolak" },
    { value: "cancelled", label: "Dibatalkan" },
];

const fmtDateTime = (iso) =>
    iso
        ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
        : "-";

function SubmissionCard({ item }) {
    const estKg = Number((item.estimated_weight_grams ?? 0) / 1000).toLocaleString("id-ID", {
        maximumFractionDigits: 2,
    });
    const verKg =
        item.actual_weight_grams != null
            ? Number(item.actual_weight_grams / 1000).toLocaleString("id-ID", {
                  maximumFractionDigits: 2,
              })
            : null;
    const points = Number(item.points_earned ?? item.points_awarded ?? 0);

    const isSelfDropoff = ["self_dropoff", "dropoff"].includes(item.delivery_method);
    const task = item.current_task;
    const hasCourier = task?.courier;

    return (
        <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(44,73,55,0.03)] transition hover:border-dauria-pine/20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1 space-y-2">
                    {/* Baris 1: kode + status utama + metode */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-dauria-pine">
                            {item.submission_code || `#SUB-${item.id}`}
                        </span>
                        <StatusBadge status={item.status} />
                        <span className="rounded-lg bg-dauria-cream px-2 py-0.5 text-[11px] font-medium text-dauria-sage">
                            {isSelfDropoff ? "Antar ke Hub" : "Kurir Pickup"}
                        </span>
                    </div>

                    {/* Baris 2: kategori + jadwal */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className="font-semibold text-gray-800">
                            {item.category?.name || "Kategori Tekstil"}
                        </span>
                        {item.pickup_schedule && (
                            <span className="text-xs text-dauria-sage">
                                Jadwal: {fmtDateTime(item.pickup_schedule)}
                            </span>
                        )}
                    </div>

                    {/* Baris 3: berat & poin */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>Estimasi: {estKg} kg</span>
                        {verKg && (
                            <span className="font-semibold text-dauria-pine">
                                Aktual: {verKg} kg
                            </span>
                        )}
                        {points > 0 && (
                            <span className="font-bold text-dauria-pine">
                                +{points.toLocaleString("id-ID")} pts
                            </span>
                        )}
                    </div>

                    {/* Baris 4: info kurir jika ada */}
                    {hasCourier && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 rounded-lg border border-dauria-pine/10 bg-dauria-cream/40 px-3 py-2 text-xs">
                            <svg
                                className="h-3.5 w-3.5 text-dauria-pine"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"
                                />
                                <circle cx="5.5" cy="18.5" r="2.5" />
                                <circle cx="18.5" cy="18.5" r="2.5" />
                            </svg>
                            <span className="font-semibold text-dauria-pine">
                                {hasCourier.name}
                            </span>
                            {task?.status_label && (
                                <StatusBadge
                                    status={task.status}
                                    label={task.status_label}
                                />
                            )}
                        </div>
                    )}

                    {/* Baris 5: alamat singkat */}
                    {item.pickup_address && (
                        <p className="line-clamp-2 text-xs leading-relaxed text-gray-500">
                            {item.pickup_address}
                        </p>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                    <Link
                        href={`/konsumen/submissions/${item.id}`}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-dauria-pine transition hover:border-dauria-pine hover:bg-dauria-cream/40"
                    >
                        Lacak Detail →
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function SubmissionsIndex({ submissions, filters = {} }) {
    const [status, setStatus] = useState(filters.status || "all");

    const handleFilterStatus = (nextStatus) => {
        setStatus(nextStatus);
        router.get(
            "/konsumen/submissions",
            { status: nextStatus !== "all" ? nextStatus : undefined },
            { preserveState: true, replace: true },
        );
    };

    const items = submissions?.data || (Array.isArray(submissions) ? submissions : []);

    return (
        <KonsumenLayout
            title="Riwayat & Lacak Setoran"
            subtitle="Pantau seluruh riwayat penjemputan tekstil, berat hasil penimbangan hub, dan perolehan poin."
            actions={
                <Link
                    href="/konsumen/submissions/create"
                    className="rounded-xl bg-dauria-pine px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#22392B]"
                >
                    + Ajukan Setoran Baru
                </Link>
            }
        >
            <Head title="Riwayat Setoran - Dauria" />

            {/* Filter Tab Status */}
            <div className="mb-5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                {STATUS_TABS.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => handleFilterStatus(tab.value)}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                            status === tab.value
                                ? "bg-dauria-pine text-white"
                                : "bg-dauria-cream/60 text-gray-600 hover:text-dauria-pine"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Daftar Setoran */}
            {items.length > 0 ? (
                <div className="space-y-3">
                    {items.map((item) => (
                        <SubmissionCard key={item.id} item={item} />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-[0_1px_3px_rgba(44,73,55,0.03)]">
                    <p className="text-xs text-dauria-sage">
                        Belum ada setoran tekstil pada filter status ini.
                    </p>
                    <Link
                        href="/konsumen/submissions/create"
                        className="mt-4 inline-block rounded-xl bg-dauria-pine px-4 py-2 text-xs font-semibold text-white hover:bg-[#22392B]"
                    >
                        + Buat Setoran Sekarang
                    </Link>
                </div>
            )}

            {submissions?.links && <Pagination links={submissions.links} />}
        </KonsumenLayout>
    );
}